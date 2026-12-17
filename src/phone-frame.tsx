import type { CSSProperties, ReactNode } from 'react';

export interface PhoneFrameProps {
  /**
   * 塞进机身里的页面内容
   */
  children?: ReactNode;
  /**
   * 机身宽度（px），屏幕高度按 393:852 自动换算
   * @default 320
   */
  width?: number;
  /**
   * 屏幕高度（px），不传时 phone 按 393:852 换算、capsule 由 children 撑开
   * @default 自动
   */
  height?: number;
  /**
   * 机身配色
   * @default 'dark'
   */
  theme?: 'dark' | 'light';
  /**
   * 是否显示顶部状态栏
   * @default true
   */
  statusBar?: boolean;
  /**
   * 状态栏时间（24 小时制，如 09:41 / 21:41）
   * @default '09:41'
   */
  time?: string;
  /**
   * 状态栏字色，深色页面内容里建议用 light
   * @default 'dark'
   */
  statusBarColor?: 'dark' | 'light';
  /**
   * 屏幕顶部造型
   * @default 'island'
   */
  notch?: 'island' | 'notch' | 'none';
  /**
   * 外形变体：phone 为 iPhone 机身；capsule 与其共用机身样式，仅去掉状态栏与灵动岛
   * @default 'phone'
   */
  variant?: 'phone' | 'capsule';
  /**
   * 附加类名
   */
  className?: string;
}

const CLASS_NAME = 'react-phone-frame';

const StatusIcons = () => (
  <span className={`${CLASS_NAME}__icons`}>
    <svg width="17" height="11" viewBox="0 0 17 11" aria-hidden="true">
      <rect x="0" y="7" width="3" height="4" rx="1" fill="currentColor" />
      <rect x="4.5" y="5" width="3" height="6" rx="1" fill="currentColor" />
      <rect x="9" y="2.5" width="3" height="8.5" rx="1" fill="currentColor" />
      <rect x="13.5" y="0" width="3" height="11" rx="1" fill="currentColor" />
    </svg>
    <svg width="16" height="11" viewBox="0 0 16 11" aria-hidden="true">
      <path
        d="M1 3.4a10 10 0 0 1 14 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M3.6 6.1a6.6 6.6 0 0 1 8.8 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="8" cy="9.4" r="1.3" fill="currentColor" />
    </svg>
    <svg width="25" height="12" viewBox="0 0 25 12" aria-hidden="true">
      <rect
        x="0.6"
        y="0.6"
        width="21"
        height="10.8"
        rx="3.2"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.4"
        strokeWidth="1.2"
      />
      <rect x="2.4" y="2.4" width="17.4" height="7.2" rx="1.8" fill="currentColor" />
      <path d="M23 4.2v3.6a2 2 0 0 0 0-3.6z" fill="currentColor" fillOpacity="0.4" />
    </svg>
  </span>
);

export const PhoneFrame = ({
  children,
  width = 320,
  height,
  theme = 'dark',
  statusBar = true,
  time = '09:41',
  statusBarColor = 'dark',
  notch = 'island',
  variant = 'phone',
  className,
}: PhoneFrameProps) => {
  const style = {
    '--rpf-width': `${width}px`,
    ...(height != null ? { '--rpf-height': `${height}px` } : {}),
  } as CSSProperties;
  const isCapsule = variant === 'capsule';

  return (
    <div
      data-component={CLASS_NAME}
      data-theme={theme}
      data-variant={variant}
      data-notch={notch}
      data-statusbar-color={statusBarColor}
      className={[CLASS_NAME, className].filter(Boolean).join(' ')}
      style={style}
    >
      <div className={`${CLASS_NAME}__screen`}>
        {!isCapsule && statusBar ? (
          <div className={`${CLASS_NAME}__statusbar`}>
            <span className={`${CLASS_NAME}__time`}>{time}</span>
            <StatusIcons />
          </div>
        ) : null}
        {!isCapsule && notch !== 'none' ? (
          <span className={`${CLASS_NAME}__notch`} />
        ) : null}
        <div className={`${CLASS_NAME}__body`}>{children}</div>
      </div>
    </div>
  );
};