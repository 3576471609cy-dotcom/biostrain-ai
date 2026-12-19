import { useId } from 'react';

interface AnimeMascotProps {
  className?: string;
}

/** 原创 Q 版科研少女形象：蓝紫渐变长发、白大褂，手捧培养皿 */
export default function AnimeMascot({ className }: AnimeMascotProps) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const hair = `hair-${uid}`;
  const skin = `skin-${uid}`;
  const coat = `coat-${uid}`;
  const iris = `iris-${uid}`;
  const agar = `agar-${uid}`;

  return (
    <svg viewBox="0 0 320 360" className={className} role="img" aria-label="科研少女形象">
      <defs>
        <linearGradient id={hair} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#A9CCFF" />
          <stop offset="48%" stopColor="#8CA6FF" />
          <stop offset="100%" stopColor="#A98CF8" />
        </linearGradient>
        <radialGradient id={skin} cx="50%" cy="42%" r="62%">
          <stop offset="0%" stopColor="#FFF4EE" />
          <stop offset="100%" stopColor="#FFDCCB" />
        </radialGradient>
        <linearGradient id={coat} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#E9EFFA" />
        </linearGradient>
        <radialGradient id={iris} cx="46%" cy="38%" r="72%">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="52%" stopColor="#4F7DFF" />
          <stop offset="100%" stopColor="#4338CA" />
        </radialGradient>
        <radialGradient id={agar} cx="42%" cy="36%" r="70%">
          <stop offset="0%" stopColor="#E8F4FF" />
          <stop offset="100%" stopColor="#B9DDFF" />
        </radialGradient>
      </defs>

      {/* 后发 */}
      <path
        d="M160 44 C 94 44 58 92 62 154 C 64 188 52 226 58 268 C 62 296 88 306 102 284 C 112 268 108 246 112 230 L 208 230 C 212 246 208 268 218 284 C 232 306 258 296 262 268 C 268 226 256 188 258 154 C 262 92 226 44 160 44 Z"
        fill={`url(#${hair})`}
      />
      {/* 侧边长发 */}
      <path
        d="M70 190 C 46 230 44 288 62 326 C 78 330 96 314 96 288 C 84 268 84 234 94 204 Z"
        fill={`url(#${hair})`}
      />
      <path
        d="M250 190 C 274 230 276 288 258 326 C 242 330 224 314 224 288 C 236 268 236 234 226 204 Z"
        fill={`url(#${hair})`}
      />

      {/* 脖子 */}
      <rect x="146" y="234" width="28" height="36" rx="12" fill="#FFD9C7" />

      {/* 白大褂 */}
      <path d="M86 360 C 90 302 112 272 148 262 L 172 262 C 208 272 230 302 234 360 Z" fill={`url(#${coat})`} />
      <path d="M148 262 L 160 302 L 134 318 Z" fill="#FFFFFF" stroke="#E2E9F5" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M172 262 L 160 302 L 186 318 Z" fill="#FFFFFF" stroke="#E2E9F5" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M146 262 L 160 300 L 174 262 Z" fill="#28304D" />

      {/* 蝴蝶结 */}
      <path d="M160 270 L 139 260 L 141 282 Z" fill="#FF8FB1" />
      <path d="M160 270 L 181 260 L 179 282 Z" fill="#FF8FB1" />
      <circle cx="160" cy="270" r="4.2" fill="#FF6F9C" />

      {/* 脸 */}
      <path
        d="M160 104 C 106 104 92 146 96 186 C 100 224 126 248 160 248 C 194 248 220 224 224 186 C 228 146 214 104 160 104 Z"
        fill={`url(#${skin})`}
      />

      {/* 眼睛 */}
      <ellipse cx="126" cy="185" rx="17" ry="20" fill="#FFFFFF" />
      <ellipse cx="194" cy="185" rx="17" ry="20" fill="#FFFFFF" />
      <ellipse cx="126" cy="186" rx="12.5" ry="15.5" fill={`url(#${iris})`} />
      <ellipse cx="194" cy="186" rx="12.5" ry="15.5" fill={`url(#${iris})`} />
      <ellipse cx="126" cy="187" rx="5" ry="7" fill="#1E1B4B" />
      <ellipse cx="194" cy="187" rx="5" ry="7" fill="#1E1B4B" />
      <circle cx="121" cy="177" r="4.5" fill="#FFFFFF" />
      <circle cx="189" cy="177" r="4.5" fill="#FFFFFF" />
      <circle cx="132" cy="193" r="2" fill="#FFFFFF" fillOpacity="0.85" />
      <circle cx="200" cy="193" r="2" fill="#FFFFFF" fillOpacity="0.85" />
      <path
        d="M108 177 C 114 164 134 162 143 172"
        fill="none"
        stroke="#2B2B4B"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d="M177 172 C 186 162 206 164 212 177"
        fill="none"
        stroke="#2B2B4B"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      {/* 眉毛 */}
      <path d="M112 156 Q 126 150 140 155" fill="none" stroke="#8A7BD4" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.7" />
      <path d="M180 155 Q 194 150 208 156" fill="none" stroke="#8A7BD4" strokeWidth="3" strokeLinecap="round" strokeOpacity="0.7" />
      {/* 腮红、鼻、嘴 */}
      <ellipse cx="108" cy="211" rx="11" ry="5.5" fill="#FF9FB5" fillOpacity="0.5" />
      <ellipse cx="212" cy="211" rx="11" ry="5.5" fill="#FF9FB5" fillOpacity="0.5" />
      <circle cx="160" cy="204" r="1.6" fill="#E8A594" />
      <path d="M151 221 Q 160 229 169 221" fill="none" stroke="#D9788F" strokeWidth="2.8" strokeLinecap="round" />

      {/* 刘海与鬓发 */}
      <path
        d="M160 66 C 108 66 80 102 82 158 C 86 140 96 124 112 116 L 118 136 C 126 122 134 112 142 108 L 148 134 C 154 120 162 110 170 106 L 176 132 C 184 120 194 112 204 112 L 208 134 C 214 126 222 120 232 118 C 238 102 236 82 220 74 C 204 67 184 66 160 66 Z"
        fill={`url(#${hair})`}
      />
      <path d="M118 96 C 138 80 176 78 202 90" fill="none" stroke="#EAF2FF" strokeWidth="5" strokeLinecap="round" strokeOpacity="0.65" />
      <path
        d="M98 128 C 84 160 82 200 92 238 C 102 234 110 224 112 212 C 104 188 104 160 110 136 Z"
        fill={`url(#${hair})`}
      />
      <path
        d="M222 128 C 236 160 238 200 228 238 C 218 234 210 224 208 212 C 216 188 216 160 210 136 Z"
        fill={`url(#${hair})`}
      />
      {/* 呆毛 */}
      <path d="M158 68 C 148 44 162 30 184 28 C 172 40 170 52 174 66 Z" fill={`url(#${hair})`} />
      {/* 星星发夹 */}
      <path
        d="M224 96 L 227 104 L 235 107 L 227 110 L 224 118 L 221 110 L 213 107 L 221 104 Z"
        fill="#FFD166"
        stroke="#FFFFFF"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* 手与培养皿 */}
      <circle cx="124" cy="322" r="10" fill={`url(#${skin})`} />
      <circle cx="196" cy="322" r="10" fill={`url(#${skin})`} />
      <circle cx="160" cy="314" r="37" fill="#FFFFFF" fillOpacity="0.92" stroke="#D9E7FA" strokeWidth="3" />
      <circle cx="160" cy="314" r="27" fill={`url(#${agar})`} />
      <path d="M137 298 A 32 32 0 0 1 170 283" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.9" />
      <circle cx="151" cy="306" r="5" fill="#4F8DFF" />
      <circle cx="169" cy="302" r="4" fill="#A78BFA" />
      <circle cx="173" cy="320" r="5.5" fill="#34C759" />
      <circle cx="153" cy="324" r="3.5" fill="#FF9F5A" />
      <circle cx="162" cy="312" r="2.5" fill="#67D4FF" />

      {/* 星光装饰 */}
      <path d="M46 84 L 49 93 L 58 96 L 49 99 L 46 108 L 43 99 L 34 96 L 43 93 Z" fill="#9EC2FF" />
      <path d="M282 64 L 284.5 72 L 292 74.5 L 284.5 77 L 282 85 L 279.5 77 L 272 74.5 L 279.5 72 Z" fill="#FFD166" />
      <path d="M292 214 L 294 220 L 300 222 L 294 224 L 292 230 L 290 224 L 284 222 L 290 220 Z" fill="#C4B5FD" />
      <path d="M30 244 L 32 250 L 38 252 L 32 254 L 30 260 L 28 254 L 22 252 L 28 250 Z" fill="#9EC2FF" />
      <circle cx="66" cy="58" r="3" fill="#C7DBFF" />
      <circle cx="274" cy="300" r="4" fill="#DCE7FF" />
      <circle cx="48" cy="322" r="2.5" fill="#FFD166" />
    </svg>
  );
}
