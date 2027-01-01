type Props = { size?: number; strokeWidth?: number };
function Icon({ size = 18, strokeWidth = 1.8, children }: Props & { children: React.ReactNode }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;
}
export const BookOpen = (p: Props) => <Icon {...p}><path d="M12 6c-3-3-7-3-10-2v14c4-1 7 0 10 3 3-3 6-4 10-3V4c-3-1-7-1-10 2zM12 6v15"/></Icon>;
export const LogOut = (p: Props) => <Icon {...p}><path d="M10 4H4v16h6M14 8l4 4-4 4M8 12h10"/></Icon>;
export const UserRound = (p: Props) => <Icon {...p}><circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-8 8-8s8 3 8 8"/></Icon>;
export const Search = (p: Props) => <Icon {...p}><circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/></Icon>;
export const Plus = (p: Props) => <Icon {...p}><path d="M12 4v16M4 12h16"/></Icon>;
