import type { IconType } from "react-icons";

export const CtrlBtn = ({className, icon: Icon, ariaLabel, onClick}: {className: string, icon: IconType, ariaLabel: string, onClick?: () => void}) => {
  return (
    <button type="button" className={className} onClick={onClick} aria-label={ariaLabel}>
      <Icon />
    </button>
  );
};