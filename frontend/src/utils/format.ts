/** 格式化工具 */
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import 'dayjs/locale/zh-cn';

dayjs.extend(relativeTime);
dayjs.locale('zh-cn');

export function formatTime(time: string): string {
  const d = dayjs(time);
  const now = dayjs();
  if (now.diff(d, 'day') < 1) {
    return d.format('HH:mm');
  }
  if (now.diff(d, 'year') < 1) {
    return d.format('MM-DD HH:mm');
  }
  return d.format('YYYY-MM-DD HH:mm');
}

export function formatRelativeTime(time: string): string {
  return dayjs(time).fromNow();
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
}
