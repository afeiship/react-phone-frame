import { expect, test } from '@rstest/core';
import { render, screen } from '@testing-library/react';
import { PhoneFrame } from '../src/phone-frame';

test('渲染 children 内容', () => {
  render(
    <PhoneFrame>
      <p>跟读页面</p>
    </PhoneFrame>,
  );
  expect(screen.getByText('跟读页面')).toBeInTheDocument();
});

test('默认输出 data-component 与深色机身', () => {
  const { container } = render(<PhoneFrame />);
  const el = container.firstElementChild!;
  expect(el).toHaveAttribute('data-component', 'react-phone-frame');
  expect(el).toHaveAttribute('data-theme', 'dark');
});

test('width 会写成 CSS 变量', () => {
  const { container } = render(<PhoneFrame width={375} />);
  const el = container.firstElementChild as HTMLElement;
  expect(el.style.getPropertyValue('--rpf-width')).toBe('375px');
});

test('height 会写成 CSS 变量，未传时不写入', () => {
  const { container, rerender } = render(<PhoneFrame variant="capsule" />);
  const el = container.firstElementChild as HTMLElement;
  expect(el.style.getPropertyValue('--rpf-height')).toBe('');

  rerender(<PhoneFrame variant="capsule" height={400} />);
  expect(el.style.getPropertyValue('--rpf-height')).toBe('400px');
});

test('statusBar 默认显示 09:41，可关闭', () => {
  const { rerender, container } = render(<PhoneFrame />);
  expect(screen.getByText('09:41')).toBeInTheDocument();

  rerender(<PhoneFrame statusBar={false} />);
  expect(screen.queryByText('09:41')).toBeNull();
  expect(container.querySelector('.react-phone-frame__statusbar')).toBeNull();
});

test('time 可自定义', () => {
  render(<PhoneFrame time="12:30" />);
  expect(screen.getByText('12:30')).toBeInTheDocument();
});

test('statusBarColor 落到根节点', () => {
  const { container, rerender } = render(<PhoneFrame />);
  expect(container.firstElementChild).toHaveAttribute(
    'data-statusbar-color',
    'dark',
  );

  rerender(<PhoneFrame statusBarColor="light" />);
  expect(container.firstElementChild).toHaveAttribute(
    'data-statusbar-color',
    'light',
  );
});

test('notch 决定顶部造型', () => {
  const { container, rerender } = render(<PhoneFrame />);
  expect(container.querySelector('.react-phone-frame__notch')).not.toBeNull();
  expect(container.firstElementChild).toHaveAttribute('data-notch', 'island');

  rerender(<PhoneFrame notch="none" />);
  expect(container.querySelector('.react-phone-frame__notch')).toBeNull();

  rerender(<PhoneFrame notch="notch" />);
  expect(container.firstElementChild).toHaveAttribute('data-notch', 'notch');
});

test('className 会附加到根节点', () => {
  const { container } = render(<PhoneFrame className="my-demo" />);
  expect(container.firstElementChild).toHaveClass('my-demo');
});

test('variant 默认为 phone，可切换到 capsule', () => {
  const { container, rerender } = render(<PhoneFrame />);
  expect(container.firstElementChild).toHaveAttribute('data-variant', 'phone');

  rerender(<PhoneFrame variant="capsule" />);
  expect(container.firstElementChild).toHaveAttribute('data-variant', 'capsule');
});

test('capsule 不渲染状态栏与灵动岛，但仍渲染 children', () => {
  const { container } = render(
    <PhoneFrame variant="capsule">
      <p>胶囊内容</p>
    </PhoneFrame>,
  );
  expect(screen.getByText('胶囊内容')).toBeInTheDocument();
  expect(screen.queryByText('09:41')).toBeNull();
  expect(container.querySelector('.react-phone-frame__statusbar')).toBeNull();
  expect(container.querySelector('.react-phone-frame__notch')).toBeNull();
});