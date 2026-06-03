import { ReactNode } from 'react';

declare module '*.jsx' {
  const content: React.ComponentType<any>;
  export default content;
}

declare module 'next' {
  interface PageProps {
    params: { [key: string]: string | string[] };
    searchParams?: { [key: string]: string | string[] | undefined };
  }
}

interface GenerateInvoicePageProps {
  initialData?: any;
  isEdit?: boolean;
  onSaveClick?: () => Promise<void> | void;
  setIsFormValid?: (isValid: boolean) => void;
  setEditInvoiceData?: (data: any) => void;
}

declare const GenerateInvoicePage: React.FC<GenerateInvoicePageProps>;

export default GenerateInvoicePage;
