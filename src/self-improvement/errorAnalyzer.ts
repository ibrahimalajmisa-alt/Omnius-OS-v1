export class ErrorAnalyzer {
  static analyze(error: any) {
    const errorStr = String(error);
    if (errorStr.includes('ENOENT')) return 'file_not_found';
    if (errorStr.includes('SyntaxError')) return 'syntax_error';
    if (errorStr.includes('Timeout')) return 'timeout';
    return 'unknown_error';
  }
}
