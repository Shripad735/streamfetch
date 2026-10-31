export function formatDuration(totalSeconds) {
  if (!totalSeconds || Number.isNaN(totalSeconds)) return "Unknown";
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = Math.floor(totalSeconds % 60);
  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
  return `${minutes}m ${seconds}s`;
}

export function formatFormatOption(format) {
  const res = format.resolution || (format.height ? `${format.height}p` : "Unknown");
  const fps = format.fps ? ` ${format.fps}fps` : "";
  const bitrate = format.tbr ? ` ${Math.round(format.tbr)}kbps` : "";
  const ext = format.ext ? ` ${format.ext.toUpperCase()}` : "";
  return `${format.formatId} | ${res}${fps}${bitrate}${ext}`;
}

export function formatBytesShort(bytes) {
  const value = Number(bytes || 0);
  if (!value || Number.isNaN(value) || value <= 0) return "";
  if (value >= 1024 ** 3) return `${(value / 1024 ** 3).toFixed(1)} GB`;
  if (value >= 1024 ** 2) return `${Math.round(value / 1024 ** 2)} MB`;
  if (value >= 1024) return `${Math.round(value / 1024)} KB`;
  return `${value} B`;
}

export function formatCodecLabel(format) {
  const video = String(format?.vcodec || "").split(".")[0];
  const audio = String(format?.acodec || "").split(".")[0];
  const parts = [];
  if (video && video !== "none") parts.push(video.toUpperCase());
  if (audio && audio !== "none") parts.push(audio.toUpperCase());
  return parts.join(" + ") || "Unknown codec";
}

export function formatResolutionLabel(format) {
  if (format?.height) {
    return `${format.height}p`;
  }
  if (format?.resolution && format.resolution !== "audio only") {
    return format.resolution;
  }
  return format?.hasVideo ? "Video" : "Audio";
}

export function statusLabel(status) {
  switch (status) {
    case "downloading":
      return "Downloading";
    case "queued":
      return "Queued";
    case "paused":
      return "Paused";
    case "retrying":
      return "Retrying";
    case "completed":
      return "Completed";
    case "failed":
      return "Failed";
    case "canceled":
      return "Canceled";
    default:
      return "Idle";
  }
}

export function statusTone(status) {
  switch (status) {
    case "completed":
      return "success";
    case "downloading":
    case "retrying":
      return "info";
    case "failed":
    case "canceled":
      return "error";
    case "paused":
      return "warning";
    default:
      return "muted";
  }
}

export function getBrowserLabel(options, value) {
  const found = options.find((item) => item.value === value);
  return found ? found.label : value;
}

export function getFileName(filePath) {
  const value = String(filePath || "");
  if (!value) return "";
  const parts = value.split(/[\\/]/);
  return parts[parts.length - 1] || value;
}
