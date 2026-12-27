import type { ReactNode } from 'react';
import { Chevron } from '../design/icons';
import './ui.css';

export function ListRow({
  icon,
  title,
  sub,
  end,
  onClick,
  chevron,
  soon,
}: {
  icon?: ReactNode;
  title: ReactNode;
  sub?: ReactNode;
  end?: ReactNode;
  onClick?: () => void;
  chevron?: boolean;
  soon?: boolean;
}) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag className="row" onClick={onClick} data-row={onClick ? '' : undefined}>
      {icon && <span className="row-icon">{icon}</span>}
      <span className="row-main">
        <span className="row-title">{title}</span>
        {sub && <span className="row-sub">{sub}</span>}
      </span>
      {soon && <span className="soon">Soon</span>}
      {end && <span className="row-end">{end}</span>}
      {chevron && <Chevron size={18} className="row-chev" />}
    </Tag>
  );
}
