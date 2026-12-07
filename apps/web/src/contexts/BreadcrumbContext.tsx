import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
  type ReactNode,
} from 'react';

type BreadcrumbContextValue = {
  dynamicTitle?: string;
  setDynamicTitle: (title: string | undefined) => void;
};

const BreadcrumbContext = createContext<BreadcrumbContextValue | null>(null);

export function BreadcrumbProvider({ children }: PropsWithChildren): ReactNode {
  const [dynamicTitle, setDynamicTitleState] = useState<string | undefined>();

  const setDynamicTitle = useCallback((title: string | undefined) => {
    setDynamicTitleState(title);
  }, []);

  const value = useMemo(
    () => ({ dynamicTitle, setDynamicTitle }),
    [dynamicTitle, setDynamicTitle],
  );

  return (
    <BreadcrumbContext.Provider value={value}>
      {children}
    </BreadcrumbContext.Provider>
  );
}

export function useBreadcrumbContext(): BreadcrumbContextValue {
  const ctx = useContext(BreadcrumbContext);
  if (!ctx) {
    throw new Error('useBreadcrumbContext must be used within BreadcrumbProvider');
  }
  return ctx;
}

/** 详情页加载后设置当前段标题（题目标题、比赛名等） */
export function useBreadcrumbLabel(title: string | undefined): void {
  const { setDynamicTitle } = useBreadcrumbContext();

  useEffect(() => {
    const label = title?.trim() || undefined;
    setDynamicTitle(label);
    return (): void => setDynamicTitle(undefined);
  }, [title, setDynamicTitle]);
}
