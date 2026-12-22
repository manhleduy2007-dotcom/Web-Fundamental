// In mỗi request ra terminal để đối chiếu với tab Network trong DevTools.
export function requestLogger(req, res, next) {
  const { method, originalUrl, body } = req;
  const contentType = req.get('content-type');

  res.on('finish', () => {
    const lines = [`\n[${new Date().toLocaleTimeString('vi-VN')}] ${method} ${originalUrl}`];
    if (contentType) lines.push(`  content-type : ${contentType}`);
    if (body && Object.keys(body).length > 0) lines.push(`  body         : ${JSON.stringify(body)}`);
    lines.push(`  response     : ${res.statusCode} ${res.get('content-type') ?? '(không có body)'}`);
    console.log(lines.join('\n'));
  });

  next();
}
