import type { Vulnerability } from './types';

// Mock vulnerability database — known vulnerable packages for demo purposes
const VULN_DB: Record<string, { severity: Vulnerability['severity']; advisory: string }> = {
  lodash: { severity: 'critical', advisory: 'Prototype Pollution in lodash < 4.17.21' },
  axios: { severity: 'high', advisory: 'Server-Side Request Forgery in axios < 1.6.0' },
  minimist: { severity: 'high', advisory: 'Prototype Pollution in minimist < 1.2.6' },
  'node-fetch': { severity: 'medium', advisory: 'URL parsing vulnerability in node-fetch < 3.3.1' },
  'yargs-parser': { severity: 'medium', advisory: 'Prototype Pollution in yargs-parser < 21.0.1' },
  shelljs: { severity: 'medium', advisory: 'Insecure command execution in shelljs < 0.8.5' },
  debug: { severity: 'low', advisory: 'ReDoS vulnerability in debug < 4.3.1' },
  'tough-cookie': { severity: 'medium', advisory: 'Prototype Pollution in tough-cookie < 4.1.3' },
  moment: { severity: 'medium', advisory: 'Regular Expression DoS in moment < 2.29.4' },
  json5: { severity: 'high', advisory: 'Prototype Pollution in json5 < 2.2.2' },
};

// Well-known transitive deps for demo enrichment
const KNOWN_TRANSITIVE: Record<string, Record<string, string>> = {
  lodash: { 'lodash._reinterpolate': '3.0.0' },
  express: {
    'accepts': '1.3.8',
    'array-flatten': '1.1.1',
    'body-parser': '1.20.1',
    'content-disposition': '0.5.4',
    'cookie': '0.5.0',
    'cookie-signature': '1.0.6',
    'debug': '2.6.9',
    'depd': '2.0.0',
    'encodeurl': '1.0.2',
    'escape-html': '1.0.3',
    'etag': '1.8.1',
    'finalhandler': '1.2.0',
    'fresh': '0.5.2',
    'http-errors': '2.0.0',
    'merge-descriptors': '1.0.1',
    'methods': '1.1.2',
    'mime': '1.6.0',
    'negotiator': '0.6.3',
    'on-finished': '2.4.1',
    'parseurl': '1.3.3',
    'path-to-regexp': '0.1.7',
    'proxy-addr': '2.0.7',
    'qs': '6.11.0',
    'range-parser': '1.2.1',
    'safe-buffer': '5.2.1',
    'send': '0.18.0',
    'serve-static': '1.15.0',
    'setprototypeof': '1.2.0',
    'statuses': '2.0.1',
    'type-is': '1.6.18',
    'utils-merge': '1.0.1',
    'vary': '1.1.2',
  },
  react: { 'js-tokens': '4.0.0', 'loose-envify': '1.4.0' },
  'react-dom': { 'scheduler': '0.23.0' },
  moment: { 'moment-timezone': '0.5.43' },
  chalk: { 'ansi-styles': '4.3.0', 'supports-color': '7.2.0' },
};

export function getVulnerability(packageName: string): Vulnerability | undefined {
  const entry = VULN_DB[packageName];
  if (entry) {
    return { severity: entry.severity, advisory: entry.advisory };
  }
  return undefined;
}

export function getKnownTransitive(name: string): Record<string, string> | undefined {
  return KNOWN_TRANSITIVE[name];
}
