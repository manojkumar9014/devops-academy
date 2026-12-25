// Safe in-browser simulated Ubuntu WSL2 + Git sandbox engine.
// Explicitly does NOT execute commands on the host machine.

export interface VirtualFile {
  type: 'file' | 'dir';
  content?: string;
  mode: string;
  owner: string;
  group: string;
  size: number;
  mtime: string;
}

export interface GitState {
  initialized: boolean;
  branch: string;
  branches: Record<string, string[]>; // branch -> commit hashes
  staged: string[];
  commits: Array<{ hash: string; message: string; branch: string; date: string; files: string[] }>;
}

export interface TerminalState {
  cwd: string;
  fs: Record<string, VirtualFile>;
  git: GitState;
  history: string[];
  user: string;
  host: string;
}

export function createInitialTerminalState(): TerminalState {
  return {
    cwd: '/home/devops',
    user: 'devops',
    host: 'wsl-ubuntu',
    history: [],
    git: {
      initialized: false,
      branch: 'main',
      branches: { main: [] },
      staged: [],
      commits: [],
    },
    fs: {
      '/': { type: 'dir', mode: 'drwxr-xr-x', owner: 'root', group: 'root', size: 4096, mtime: 'Dec 25 08:00' },
      '/home': { type: 'dir', mode: 'drwxr-xr-x', owner: 'root', group: 'root', size: 4096, mtime: 'Dec 25 08:00' },
      '/home/devops': { type: 'dir', mode: 'drwxr-x---', owner: 'devops', group: 'devops', size: 4096, mtime: 'Dec 25 09:00' },
      '/home/devops/lab': { type: 'dir', mode: 'drwxr-xr-x', owner: 'devops', group: 'devops', size: 4096, mtime: 'Dec 25 09:00' },
      '/home/devops/lab/README.md': {
        type: 'file',
        mode: '-rw-r--r--',
        owner: 'devops',
        group: 'devops',
        size: 162,
        mtime: 'Dec 25 09:00',
        content: '# DevOps Academy Sandbox\nPractice safe Linux and Git commands here.\nNote: This is a simulated environment, NOT your real Ubuntu WSL2 machine.\n',
      },
      '/home/devops/lab/app.log': {
        type: 'file',
        mode: '-rw-r--r--',
        owner: 'devops',
        group: 'devops',
        size: 294,
        mtime: 'Dec 25 09:05',
        content:
          '2026-12-25T09:01:02Z INFO  server started on port 8080\n' +
          '2026-12-25T09:02:14Z INFO  GET /health 200 4ms\n' +
          '2026-12-25T09:03:09Z WARN  database latency elevated (142ms)\n' +
          '2026-12-25T09:03:45Z ERROR connection refused to redis:6379\n' +
          '2026-12-25T09:04:12Z INFO  retry succeeded redis:6379\n',
      },
      '/home/devops/lab/deploy.sh': {
        type: 'file',
        mode: '-rwxr-xr-x',
        owner: 'devops',
        group: 'devops',
        size: 98,
        mtime: 'Dec 25 09:10',
        content: '#!/usr/bin/env bash\nset -euo pipefail\necho "Deploying service v1.0.0..."\necho "Health check OK"\n',
      },
      '/etc': { type: 'dir', mode: 'drwxr-xr-x', owner: 'root', group: 'root', size: 4096, mtime: 'Dec 25 08:00' },
      '/etc/hosts': {
        type: 'file',
        mode: '-rw-r--r--',
        owner: 'root',
        group: 'root',
        size: 56,
        mtime: 'Dec 25 08:00',
        content: '127.0.0.1 localhost\n127.0.1.1 wsl-ubuntu\n',
      },
    },
  };
}

function normalizePath(cwd: string, target: string): string {
  if (!target || target === '~') return '/home/devops';
  let raw = target.startsWith('~/')
    ? '/home/devops/' + target.slice(2)
    : target.startsWith('/')
      ? target
      : `${cwd}/${target}`;
  const parts = raw.split('/').filter(Boolean);
  const resolved: string[] = [];
  for (const p of parts) {
    if (p === '.') continue;
    if (p === '..') resolved.pop();
    else resolved.push(p);
  }
  return '/' + resolved.join('/');
}

function getChildren(fs: Record<string, VirtualFile>, dirPath: string): Array<{ name: string; path: string; entry: VirtualFile }> {
  const prefix = dirPath === '/' ? '/' : dirPath + '/';
  const out: Array<{ name: string; path: string; entry: VirtualFile }> = [];
  for (const [p, entry] of Object.entries(fs)) {
    if (p === dirPath || !p.startsWith(prefix)) continue;
    const rest = p.slice(prefix.length);
    if (!rest.includes('/')) {
      out.push({ name: rest, path: p, entry });
    }
  }
  return out.sort((a, b) => a.name.localeCompare(b.name));
}

function modeFromOctal(octal: string, isDir: boolean): string {
  const map: Record<string, string> = {
    '0': '---', '1': '--x', '2': '-w-', '3': '-wx',
    '4': 'r--', '5': 'r-x', '6': 'rw-', '7': 'rwx',
  };
  const digits = octal.slice(-3);
  if (!/^[0-7]{3}$/.test(digits)) return isDir ? 'drwxr-xr-x' : '-rw-r--r--';
  return (isDir ? 'd' : '-') + digits.split('').map((d) => map[d]).join('');
}

export function executeSimulatedCommand(
  input: string,
  prevState: TerminalState
): { output: string; state: TerminalState; clear?: boolean } {
  const trimmed = input.trim();
  if (!trimmed) return { output: '', state: prevState };

  const state: TerminalState = {
    ...prevState,
    fs: { ...prevState.fs },
    git: {
      ...prevState.git,
      branches: { ...prevState.git.branches },
      staged: [...prevState.git.staged],
      commits: [...prevState.git.commits],
    },
    history: [...prevState.history, trimmed],
  };

  // Support simple redirection: echo "hello" > file.txt
  const redirectMatch = trimmed.match(/^echo\s+(.+?)\s*(>>?)\s*(\S+)$/);
  if (redirectMatch) {
    const [, rawText, op, targetFile] = redirectMatch;
    const cleanText = rawText.replace(/^["']|["']$/g, '') + '\n';
    const fullPath = normalizePath(state.cwd, targetFile);
    const existing = state.fs[fullPath];
    const content = op === '>>' && existing?.content ? existing.content + cleanText : cleanText;
    state.fs[fullPath] = {
      type: 'file',
      mode: existing?.mode || '-rw-r--r--',
      owner: state.user,
      group: state.user,
      size: content.length,
      mtime: 'Dec 25 09:30',
      content,
    };
    return { output: '', state };
  }

  const tokens = trimmed.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)?.map((t) => t.replace(/^["']|["']$/g, '')) || [];
  const cmd = tokens[0];
  const args = tokens.slice(1);

  switch (cmd) {
    case 'clear':
      return { output: '', state, clear: true };

    case 'help':
      return {
        output: [
          'Available simulated commands (SAFE SANDBOX — does not touch your PC):',
          '  Linux Files : pwd, ls [-la], cd, mkdir [-p], touch, cat, echo, cp, mv, rm [-r], head, tail, wc',
          '  Permissions : chmod <octal> <file>, chown <user>:<group> <file>, whoami, id',
          '  Search/Logs : grep [-i] <pattern> <file>, find <path> -name <name>',
          '  System/Net  : uname -a, df -h, free -h, ps aux, ip a, ss -tulpn, ping -c 2 <host>, dig <host>, curl -I <url>',
          '  Git Sandbox : git init, git status, git add <file|.>, git commit -m "msg", git branch [name], git checkout [-b] <branch>, git log --oneline',
          '  Utility     : history, clear, date, help',
        ].join('\n'),
        state,
      };

    case 'pwd':
      return { output: state.cwd, state };

    case 'whoami':
      return { output: state.user, state };

    case 'id':
      return { output: `uid=1000(${state.user}) gid=1000(${state.user}) groups=1000(${state.user}),27(sudo),999(docker)`, state };

    case 'uname':
      return {
        output: 'Linux wsl-ubuntu 5.15.153.1-microsoft-standard-WSL2 #1 SMP x86_64 GNU/Linux',
        state,
      };

    case 'date':
      return { output: new Date().toUTCString(), state };

    case 'history':
      return {
        output: state.history.map((h, i) => `  ${String(i + 1).padStart(3, ' ')}  ${h}`).join('\n'),
        state,
      };

    case 'echo':
      return { output: args.join(' '), state };

    case 'ls': {
      const flags = args.filter((a) => a.startsWith('-')).join('');
      const targetArg = args.find((a) => !a.startsWith('-'));
      const target = normalizePath(state.cwd, targetArg || '.');
      const node = state.fs[target];
      if (!node) return { output: `ls: cannot access '${targetArg || '.'}': No such file or directory`, state };
      if (node.type === 'file') {
        return {
          output: flags.includes('l')
            ? `${node.mode} 1 ${node.owner} ${node.group} ${String(node.size).padStart(5, ' ')} ${node.mtime} ${target.split('/').pop()}`
            : target.split('/').pop() || target,
          state,
        };
      }
      const children = getChildren(state.fs, target);
      if (flags.includes('l')) {
        const lines = children.map(
          ({ name, entry }) =>
            `${entry.mode} 1 ${entry.owner} ${entry.group} ${String(entry.size).padStart(5, ' ')} ${entry.mtime} ${name}${entry.type === 'dir' ? '/' : ''}`
        );
        return { output: `total ${children.length * 4}\n` + lines.join('\n'), state };
      }
      return {
        output: children.map(({ name, entry }) => (entry.type === 'dir' ? `${name}/` : name)).join('  '),
        state,
      };
    }

    case 'cd': {
      const target = normalizePath(state.cwd, args[0] || '~');
      const node = state.fs[target];
      if (!node) return { output: `bash: cd: ${args[0]}: No such file or directory`, state };
      if (node.type !== 'dir') return { output: `bash: cd: ${args[0]}: Not a directory`, state };
      state.cwd = target;
      return { output: '', state };
    }

    case 'mkdir': {
      const targets = args.filter((a) => !a.startsWith('-'));
      if (targets.length === 0) return { output: 'mkdir: missing operand', state };
      for (const t of targets) {
        const full = normalizePath(state.cwd, t);
        state.fs[full] = {
          type: 'dir',
          mode: 'drwxr-xr-x',
          owner: state.user,
          group: state.user,
          size: 4096,
          mtime: 'Dec 25 09:30',
        };
      }
      return { output: '', state };
    }

    case 'touch': {
      if (args.length === 0) return { output: 'touch: missing file operand', state };
      for (const t of args) {
        const full = normalizePath(state.cwd, t);
        if (!state.fs[full]) {
          state.fs[full] = {
            type: 'file',
            mode: '-rw-r--r--',
            owner: state.user,
            group: state.user,
            size: 0,
            mtime: 'Dec 25 09:30',
            content: '',
          };
        }
      }
      return { output: '', state };
    }

    case 'cat': {
      if (!args[0]) return { output: 'cat: missing file operand', state };
      const full = normalizePath(state.cwd, args[0]);
      const node = state.fs[full];
      if (!node) return { output: `cat: ${args[0]}: No such file or directory`, state };
      if (node.type === 'dir') return { output: `cat: ${args[0]}: Is a directory`, state };
      return { output: node.content || '', state };
    }

    case 'head': {
      const full = normalizePath(state.cwd, args[args.length - 1] || '');
      const node = state.fs[full];
      if (!node || node.type !== 'file') return { output: `head: cannot open '${args[args.length - 1]}'`, state };
      return { output: (node.content || '').split('\n').slice(0, 5).join('\n'), state };
    }

    case 'tail': {
      const full = normalizePath(state.cwd, args[args.length - 1] || '');
      const node = state.fs[full];
      if (!node || node.type !== 'file') return { output: `tail: cannot open '${args[args.length - 1]}'`, state };
      return { output: (node.content || '').split('\n').slice(-5).join('\n'), state };
    }

    case 'wc': {
      const full = normalizePath(state.cwd, args[args.length - 1] || '');
      const node = state.fs[full];
      if (!node || node.type !== 'file') return { output: `wc: ${args[args.length - 1]}: No such file`, state };
      const text = node.content || '';
      const lines = text.split('\n').filter(Boolean).length;
      const words = text.split(/\s+/).filter(Boolean).length;
      return { output: `  ${lines}  ${words}  ${text.length} ${args[args.length - 1]}`, state };
    }

    case 'grep': {
      const ci = args.includes('-i') || args.includes('-ri') || args.includes('-ni');
      const positional = args.filter((a) => !a.startsWith('-'));
      const [pattern, file] = positional;
      if (!pattern || !file) return { output: 'Usage: grep [-i] <pattern> <file>', state };
      const full = normalizePath(state.cwd, file);
      const node = state.fs[full];
      if (!node || node.type !== 'file') return { output: `grep: ${file}: No such file`, state };
      const needle = ci ? pattern.toLowerCase() : pattern;
      const hits = (node.content || '')
        .split('\n')
        .filter((line) => (ci ? line.toLowerCase().includes(needle) : line.includes(needle)));
      return { output: hits.join('\n') || '(no matches)', state };
    }

    case 'find': {
      const root = normalizePath(state.cwd, args[0] || '.');
      const nameIdx = args.indexOf('-name');
      const pattern = nameIdx >= 0 ? args[nameIdx + 1]?.replace(/\*/g, '') : '';
      const results = Object.keys(state.fs).filter(
        (p) => p.startsWith(root) && (!pattern || p.toLowerCase().includes(pattern.toLowerCase()))
      );
      return { output: results.join('\n'), state };
    }

    case 'chmod': {
      const [mode, file] = args;
      if (!mode || !file) return { output: 'Usage: chmod <octal> <file>', state };
      const full = normalizePath(state.cwd, file);
      if (!state.fs[full]) return { output: `chmod: cannot access '${file}': No such file or directory`, state };
      state.fs[full] = {
        ...state.fs[full],
        mode: modeFromOctal(mode, state.fs[full].type === 'dir'),
      };
      return { output: '', state };
    }

    case 'chown': {
      const [ownerSpec, file] = args;
      if (!ownerSpec || !file) return { output: 'Usage: chown <user>[:<group>] <file>', state };
      const full = normalizePath(state.cwd, file);
      if (!state.fs[full]) return { output: `chown: cannot access '${file}': No such file or directory`, state };
      const [owner, group] = ownerSpec.split(':');
      state.fs[full] = {
        ...state.fs[full],
        owner: owner || state.fs[full].owner,
        group: group || owner || state.fs[full].group,
      };
      return { output: '', state };
    }

    case 'cp': {
      const positional = args.filter((a) => !a.startsWith('-'));
      const [src, dst] = positional;
      if (!src || !dst) return { output: 'Usage: cp <src> <dst>', state };
      const fullSrc = normalizePath(state.cwd, src);
      const fullDst = normalizePath(state.cwd, dst);
      if (!state.fs[fullSrc]) return { output: `cp: cannot stat '${src}': No such file`, state };
      state.fs[fullDst] = { ...state.fs[fullSrc] };
      return { output: '', state };
    }

    case 'mv': {
      const [src, dst] = args;
      if (!src || !dst) return { output: 'Usage: mv <src> <dst>', state };
      const fullSrc = normalizePath(state.cwd, src);
      const fullDst = normalizePath(state.cwd, dst);
      if (!state.fs[fullSrc]) return { output: `mv: cannot stat '${src}': No such file`, state };
      state.fs[fullDst] = { ...state.fs[fullSrc] };
      delete state.fs[fullSrc];
      return { output: '', state };
    }

    case 'rm': {
      const recursive = args.includes('-r') || args.includes('-rf');
      const targetArg = args.find((a) => !a.startsWith('-'));
      if (!targetArg) return { output: 'rm: missing operand', state };
      const full = normalizePath(state.cwd, targetArg);
      if (!state.fs[full]) return { output: `rm: cannot remove '${targetArg}': No such file or directory`, state };
      if (state.fs[full].type === 'dir' && !recursive) {
        return { output: `rm: cannot remove '${targetArg}': Is a directory (use -r)`, state };
      }
      if (full === '/' || full === '/home/devops') {
        return { output: 'rm: refusing to delete protected sandbox root directory', state };
      }
      for (const k of Object.keys(state.fs)) {
        if (k === full || k.startsWith(full + '/')) delete state.fs[k];
      }
      return { output: '', state };
    }

    case 'df':
      return {
        output: [
          'Filesystem      Size  Used Avail Use% Mounted on',
          '/dev/sdc        251G   18G  221G   8% /',
          'tmpfs           7.8G     0  7.8G   0% /dev/shm',
          'C:\\             476G  210G  266G  45% /mnt/c',
        ].join('\n'),
        state,
      };

    case 'free':
      return {
        output: [
          '               total        used        free      shared  buff/cache   available',
          'Mem:            15Gi       2.4Gi       9.8Gi       120Mi       3.4Gi        12Gi',
          'Swap:          4.0Gi          0B       4.0Gi',
        ].join('\n'),
        state,
      };

    case 'ps':
      return {
        output: [
          'USER       PID %CPU %MEM   VSZ   RSS TTY  STAT START   TIME COMMAND',
          'root         1  0.0  0.1 16820 11200 ?    Ss   08:00   0:01 /sbin/init',
          'root       214  0.1  0.4 42100 32140 ?    Ss   08:01   0:04 /usr/bin/dockerd',
          'www-data   402  0.0  0.1 10440  8120 ?    S    08:02   0:00 nginx: worker process',
          'devops     510  0.0  0.0  9820  5200 pts0 Ss   09:00   0:00 -bash',
        ].join('\n'),
        state,
      };

    case 'ip':
      return {
        output: [
          '1: lo: <LOOPBACK,UP> mtu 65536 state UNKNOWN',
          '    inet 127.0.0.1/8 scope host lo',
          '2: eth0: <BROADCAST,MULTICAST,UP> mtu 1500 state UP',
          '    inet 172.24.80.12/20 brd 172.24.95.255 scope global eth0',
        ].join('\n'),
        state,
      };

    case 'ss':
      return {
        output: [
          'Netid State   Local Address:Port   Peer Address:Port  Process',
          'tcp   LISTEN  0.0.0.0:22           0.0.0.0:*          users:(("sshd",pid=189))',
          'tcp   LISTEN  0.0.0.0:80           0.0.0.0:*          users:(("nginx",pid=402))',
          'tcp   LISTEN  127.0.0.1:5432       0.0.0.0:*          users:(("postgres",pid=355))',
        ].join('\n'),
        state,
      };

    case 'ping': {
      const host = args[args.length - 1] || '127.0.0.1';
      return {
        output: [
          `PING ${host} (93.184.216.34) 56(84) bytes of data. [SIMULATED]`,
          `64 bytes from ${host}: icmp_seq=1 ttl=56 time=12.4 ms`,
          `64 bytes from ${host}: icmp_seq=2 ttl=56 time=11.9 ms`,
          `--- ${host} ping statistics ---`,
          `2 packets transmitted, 2 received, 0% packet loss, rtt avg = 12.1 ms`,
        ].join('\n'),
        state,
      };
    }

    case 'dig': {
      const host = args.find((a) => !a.startsWith('+') && !a.startsWith('-')) || 'github.com';
      return {
        output: `; <<>> DiG SIMULATED <<>> ${host}\n${host}.\t300\tIN\tA\t140.82.121.4`,
        state,
      };
    }

    case 'curl':
      return {
        output: [
          'HTTP/2 200  [SIMULATED]',
          'content-type: text/html; charset=utf-8',
          'server: nginx/1.24.0 (Ubuntu)',
          'cache-control: max-age=3600',
        ].join('\n'),
        state,
      };

    case 'git': {
      const sub = args[0];
      if (!sub) return { output: 'usage: git <init|status|add|commit|branch|checkout|switch|log>', state };

      if (sub === 'init') {
        state.git.initialized = true;
        return { output: `Initialized empty Git repository in ${state.cwd}/.git/`, state };
      }

      if (!state.git.initialized) {
        return { output: 'fatal: not a git repository (or any of the parent directories): .git — run "git init" first.', state };
      }

      if (sub === 'status') {
        const stagedStr = state.git.staged.length
          ? `Changes to be committed:\n` + state.git.staged.map((f) => `  \tnew file:   ${f}`).join('\n')
          : 'nothing staged for commit (use "git add <file>" to stage)';
        return {
          output: `On branch ${state.git.branch}\n${state.git.commits.length === 0 ? 'No commits yet\n' : ''}${stagedStr}`,
          state,
        };
      }

      if (sub === 'add') {
        const target = args[1];
        if (!target) return { output: 'Nothing specified, nothing added.', state };
        if (target === '.') {
          const files = getChildren(state.fs, state.cwd).filter((c) => c.entry.type === 'file').map((c) => c.name);
          state.git.staged = Array.from(new Set([...state.git.staged, ...files]));
        } else {
          state.git.staged = Array.from(new Set([...state.git.staged, target]));
        }
        return { output: '', state };
      }

      if (sub === 'commit') {
        const mIdx = args.indexOf('-m');
        const msg = mIdx >= 0 ? args[mIdx + 1] : '';
        if (!msg) return { output: 'error: switch `m` requires a commit message', state };
        if (state.git.staged.length === 0) return { output: 'nothing to commit (run "git add ." first)', state };
        const hash = Math.random().toString(16).slice(2, 9);
        state.git.commits.unshift({
          hash,
          message: msg,
          branch: state.git.branch,
          date: new Date().toISOString().slice(0, 19).replace('T', ' '),
          files: [...state.git.staged],
        });
        state.git.branches[state.git.branch] = [hash, ...(state.git.branches[state.git.branch] || [])];
        const count = state.git.staged.length;
        state.git.staged = [];
        return { output: `[${state.git.branch} ${hash}] ${msg}\n ${count} file(s) changed`, state };
      }

      if (sub === 'branch') {
        const newBranch = args[1];
        if (!newBranch) {
          return {
            output: Object.keys(state.git.branches)
              .map((b) => (b === state.git.branch ? `* ${b}` : `  ${b}`))
              .join('\n'),
            state,
          };
        }
        state.git.branches[newBranch] = [...(state.git.branches[state.git.branch] || [])];
        return { output: '', state };
      }

      if (sub === 'checkout' || sub === 'switch') {
        const createFlag = args.includes('-b') || args.includes('-c');
        const branchName = args[args.length - 1];
        if (createFlag) {
          state.git.branches[branchName] = [...(state.git.branches[state.git.branch] || [])];
          state.git.branch = branchName;
          return { output: `Switched to a new branch '${branchName}'`, state };
        }
        if (!(branchName in state.git.branches)) {
          return { output: `error: pathspec '${branchName}' did not match any branch`, state };
        }
        state.git.branch = branchName;
        return { output: `Switched to branch '${branchName}'`, state };
      }

      if (sub === 'log') {
        if (state.git.commits.length === 0) return { output: 'fatal: your current branch does not have any commits yet', state };
        return {
          output: state.git.commits
            .map((c) => `${c.hash} (${c.branch}) ${c.message}`)
            .join('\n'),
          state,
        };
      }

      return { output: `git: '${sub}' is not simulated yet. Try init, status, add, commit, branch, checkout, log.`, state };
    }

    default:
      return {
        output: `bash: ${cmd}: command not found in safe sandbox. Type 'help' to see supported Linux & Git commands.`,
        state,
      };
  }
}
