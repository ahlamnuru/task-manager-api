export default function logger(req, res, next) {
  const start =Date.now();

  res.on("finish", () => {
    const ms =Date.now() -start;
    const shortId = ms.toString().slice(0,8)
    console.log(`${shortId} ${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
    
  })
}