"use client";
import React, { forwardRef } from "react";
import Image from "next/image";

const InvoiceLayout = forwardRef(({ children }, ref) => {
  return (
    <div ref={ref} className="bg-white h-full">
      <Image
        src="/images/letter-head-top.jpg"
        alt="Letter Head"
        width={1000}
        height={100}
        className="w-full"
        priority
      />
      <div>{children}</div>
      <div className="p-8">
        <h1 className="text-3xl font-extrabold mb-4">MAXON ENTERPRISES</h1>
        <p className="text-sm">
          Zeeshan ur Rehman resident of Pakistan carrying a business in Karachi
          by the name (Maxon Enterprises) being wholesaler / distributor gives
          this warranty on behalf of manufacturer / importer that the drug
          described in the invoice sold by us do not contravene in any way the
          provision of section 23 of the drug act 1976.
        </p>
      </div>
      {/* <Image
        src="/images/letter-head-bottom.jpg"
        alt="Letter Head"
        width={1000}
        height={200}
        className="w-full h-auto"
        priority
      /> */}
    </div>
  );
});

InvoiceLayout.displayName = "InvoiceLayout";

export default InvoiceLayout;
