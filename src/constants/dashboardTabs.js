import {
  MdManageAccounts,
  MdOutlineAccountBalance,
  MdOutlinePhonelinkSetup,
  MdOutlineSell,
  MdProductionQuantityLimits,
  MdSell,
} from "react-icons/md";
import { TbReportSearch, TbFileInvoice } from "react-icons/tb";
import { GiBuyCard } from "react-icons/gi";
import { LuFolderSync } from "react-icons/lu";
import { AiFillProduct } from "react-icons/ai";
import { FaBook, FaBookOpen, FaList, FaSync, FaUser } from "react-icons/fa";
import { GrTransaction } from "react-icons/gr";
import { SiCashapp } from "react-icons/si";
import { CiBank } from "react-icons/ci";

export const menuItems = [
  {
    title: "Setup",
    icon: <MdOutlinePhonelinkSetup />,
    items: [
      {
        name: "Products",
        href: "/setup/product",
        icon: <MdProductionQuantityLimits />,
      },
      {
        name: "Trade Partners",
        href: "/setup/trade-partners",
        icon: <FaUser />,
      },
      { name: "Bank Setup", href: "/setup/bank", icon: <MdManageAccounts /> },
      {
        name: "Chart of Account",
        href: "/setup/chart-of-account",
        icon: <TbReportSearch />,
      },
      {
        name: "Expense",
        href: "/setup/expense",
        icon: <MdOutlineSell />,
      },
    ],
  },
  {
    title: "Transaction",
    icon: <GrTransaction />,
    items: [
      {
        name: "Generate Sale Invoice",
        href: "/transaction/generate-sale-invoice",
        icon: <FaBook />,
      },
      {
        name: "Generate Purchase Invoice",
        href: "/transaction/generate-purchase-invoice",
        icon: <FaBook />,
      },
    ],
  },
  {
    title: "Accounts",
    icon: <MdManageAccounts />,
    items: [
      {
        name: "Bank Voucher",
        href: "/accounts/bank-voucher",
        icon: <CiBank />,
      },
    ],
  },
  {
    title: "Reports",
    icon: <TbReportSearch />,
    items: [
      {
        name: "Sale Invoice",
        href: "/reports/sale-invoice",
        icon: <TbFileInvoice />,
      },
      {
        name: "Purchase Invoice",
        href: "/reports/purchase-invoice",
        icon: <TbFileInvoice />,
      },
      {
        name: "Sale Register",
        href: "/reports/sale-register",
        icon: <MdOutlineSell />,
      },
      {
        name: "Purchase Register",
        href: "/reports/purchase-register",
        icon: <FaBookOpen />,
      },
      {
        name: "Account Ledger",
        href: "/reports/account-ledger",
        icon: <MdOutlineAccountBalance />,
      },
      {
        name: "Item Transaction Detail",
        href: "/reports/item-transaction",
        icon: <GrTransaction />,
      },
      {
        name: "Bank Ledger",
        href: "/reports/bank-ledger",
        icon: <CiBank />,
      },
    ],
  },
];

export const ACCOUNT_TYPES = {
  ASSET: "Asset",
  LIABILITY: "Liability",
  EQUITY: "Equity",
  INCOME: "Income",
  EXPENSE: "Expense",
  BANK: "Bank",
  CASH: "Cash",
  FIXED_ASSET: "Fixed Asset",
  PAYABLE: "Payable",
  RECEIVABLE: "Receivable",
  COST_OF_GOODS_SOLD: "Cost of Goods Sold",
  OTHER_CURRENT_ASSET: "Other Current Asset",
  OTHER_CURRENT_LIABILITY: "Other Current Liability",
  LONG_TERM_LIABILITY: "Long Term Liability",
  OTHER_INCOME: "Other Income",
  OTHER_EXPENSE: "Other Expense",
};
