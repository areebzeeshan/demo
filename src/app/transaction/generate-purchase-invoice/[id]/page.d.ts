import { ReactNode } from 'react';

declare module '*.jsx' {
  const content: React.ComponentType<any>;
  export default content;
}

declare module 'next' {
  interface PageProps {
    params: { id: string };
    searchParams?: { [key: string]: string | string[] | undefined };
  }
}

interface EditInvoicePageProps {
  params: {
    id: string;
  };
}

export default function EditInvoicePage(props: EditInvoicePageProps): JSX.Element;
