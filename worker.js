const VIDEO_PATHS = new Set(["/field-flow.mp4", "/field-flow-fast.mp4", "/field-flow-play.mp4"]);

function fullResponse(buffer, sourceHeaders, status = 200) {
  const headers = new Headers(sourceHeaders);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Cache-Control", "public, max-age=86400");
  headers.set("Content-Length", String(buffer.byteLength));
  headers.delete("Content-Range");
  return new Response(buffer, { status, headers });
}

function rangeNotSatisfiable(sourceHeaders, size) {
  const headers = new Headers(sourceHeaders);
  headers.set("Accept-Ranges", "bytes");
  headers.set("Content-Range", `bytes */${size}`);
  headers.delete("Content-Length");
  return new Response(null, { status: 416, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!VIDEO_PATHS.has(url.pathname) || !["GET", "HEAD"].includes(request.method)) {
      return env.ASSETS.fetch(request);
    }

    const rangeHeader = request.method === "GET" ? request.headers.get("Range") : null;
    if (!rangeHeader) {
      const response = await env.ASSETS.fetch(request);
      const headers = new Headers(response.headers);
      if (response.ok) { headers.set("Accept-Ranges", "bytes"); headers.set("Content-Type", "video/mp4"); }
      return new Response(request.method === "HEAD" ? null : response.body, { status: response.status, statusText: response.statusText, headers });
    }

    // Static Assets currently answers Range with the full file; slice this small clip into a valid 206.
    const asset = await env.ASSETS.fetch(new Request(url.toString(), { method: "GET" }));
    if (!asset.ok) return asset;
    const buffer = await asset.arrayBuffer();
    const size = buffer.byteLength;
    const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
    if (!match) return fullResponse(buffer, asset.headers);

    let start;
    let end = size - 1;
    if (match[1] === "") {
      const suffixLength = Number(match[2]);
      if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) return rangeNotSatisfiable(asset.headers, size);
      start = Math.max(0, size - suffixLength);
    } else {
      start = Number(match[1]);
      if (match[2] !== "") end = Math.min(Number(match[2]), size - 1);
    }

    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start < 0 || start >= size || end < start) {
      return rangeNotSatisfiable(asset.headers, size);
    }

    const ifRange = request.headers.get("If-Range");
    const etag = asset.headers.get("ETag");
    if (ifRange && etag && ifRange !== etag) return fullResponse(buffer, asset.headers);

    const headers = new Headers(asset.headers);
    headers.set("Content-Type", "video/mp4");
    headers.delete("Content-Encoding");
    headers.set("Accept-Ranges", "bytes");
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
    headers.set("Content-Length", String(end - start + 1));
    headers.set("Cache-Control", "public, max-age=86400");
    return new Response(buffer.slice(start, end + 1), { status: 206, headers });
  }
};