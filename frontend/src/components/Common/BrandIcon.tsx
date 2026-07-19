/**
 * BrandIcon — RAG 知识库问答系统品牌图标
 * 融合 文档 + 对话气泡 + 智慧光芒 元素
 * 使用品牌蓝渐变，可自定义尺寸和颜色模式
 *
 * 替代传统 emoji 图标，提升品牌专业辨识度
 */
interface BrandIconProps {
  size?: number;
  dark?: boolean;  // 用于深色背景场景
}

export default function BrandIcon({ size = 32, dark = false }: BrandIconProps) {
  const s = size;
  const fill = dark ? 'none' : 'none';
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
      {/* 文档基底 */}
      <rect x="6" y="3" width="20" height="26" rx="3" stroke="url(#brandIconGrad)" strokeWidth="1.5" fill={dark ? 'rgba(255,255,255,0.12)' : 'none'} />
      {/* 文档横线 */}
      <rect x="10" y="10" width="12" height="2" rx="1" fill="url(#brandIconGrad)" opacity="0.7" />
      <rect x="10" y="15" width="12" height="2" rx="1" fill="url(#brandIconGrad)" opacity="0.5" />
      <rect x="10" y="20" width="8" height="2" rx="1" fill="url(#brandIconGrad)" opacity="0.3" />
      {/* 对话气泡 */}
      <path d="M20 20l4 3v-3h2a2 2 0 002-2v-8a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h14z"
        fill="url(#brandIconGrad)" opacity="0.15" />
      {/* 智慧 / AI 星芒 */}
      <circle cx="24" cy="9" r="4" fill="url(#brandIconGrad)" opacity="0.9" />
      <path d="M24 7v4M22 9h4" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
      <defs>
        <linearGradient id="brandIconGrad" x1="0" y1="0" x2="32" y2="32">
          <stop stopColor="#3050FF" />
          <stop offset="1" stopColor="#4B6BFF" />
        </linearGradient>
      </defs>
    </svg>
  );
}
