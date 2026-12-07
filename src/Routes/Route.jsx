import { createBrowserRouter, Navigate, Outlet } from 'react-router-dom'
import AuthLayout from '../Auth/AuthLayout'
import Login from '../Auth/Pages/Login'
import ProtectedRoute from './ProtectedRoute'
import EmployeeDashboard from '../Roles/Employee/Pages/EmployeeDashboard'
import EmployeeHome from '../Roles/Employee/Components/EmployeeHome'
import AdvanceRequestForm from '../Features/Advance Request/AdvanceRequestForm'
import LineManagerHome from '../Roles/Line Manager/Components/LineManagerHome'
import LineManagerDashboard from '../Roles/Line Manager/Pages/LineManagerDashboard'
import ManagerApproval from '../Features/Advance Request/ManagerApproal'
import VPDashboard from '../Roles/VP Operations/Pages/VPDashboard'
import VPHome from '../Roles/VP Operations/Components/VPHome'
import VPApproval from '../Features/Advance Request/VPApproval'
import EmployeeMyRequests from '../Features/Advance Request/Pages/EmployeeMyRequests'
import EmployeeAdvanceSettlementPage from '../Features/Advance Settlement/Pages/EmployeeAdvanceSettlementPage'
import ExpenseRequestsPage from '../Features/Advance Settlement/Pages/ExpenseRequestsPage'
import MySettlements from '../Features/Advance Settlement/Components/MySettlements'
import SupervisorDashboard from '../Roles/Supervisor/Pages/SupervisorDashboard'
import SupervisorHome from '../Roles/Supervisor/Components/SupervisorHome'
import MaterialRequestForm from '../Features/PurchaseBookingHKMaterial/MaterialRequestsForm'
import ManagerDashboard from '../Roles/Manager/Pages/ManagerDashboard'
import ManagerHome from '../Roles/Manager/Components/ManagerHome'
import MaterialRequestApprovalTable from '../Features/PurchaseBookingHKMaterial/MaterialRequestApproval'
import PHDashboard from '../Roles/PH/Pages/PHDashboard'
import PHHome from '../Roles/PH/Components/PHHome'
import ProjectHeadApprovalTable from '../Features/PurchaseBookingHKMaterial/ProjectHeadApprovalTable'
import PurchaseOrderForm from '../Features/PurchaseBookingHKMaterial/POForm'
import VendorDashboard from '../Roles/Vendor/Pages/VendorDashboard'
import VendorHome from '../Roles/Vendor/Components/VendorHome'
import MaterialRequestTable from '../Features/PurchaseBookingHKMaterial/MaterialRequestTable'
import GenerateDCForm from '../Features/PurchaseBookingHKMaterial/GenerateDCForm'
import VendorDCPage from '../Features/PurchaseBookingHKMaterial/VendorDCPage'
import DCUpload from '../Features/PurchaseBookingHKMaterial/DCUpload'
import VendorInvoiceUpload from '../Features/PurchaseBookingHKMaterial/VendorInvoiceUpload'
import MyInvoiceUpload from '../Features/PurchaseBookingHKMaterial/MyInvoiceUpload'
import PHInvoiceReview from '../Features/PurchaseBookingHKMaterial/PHInvoiceReview'
import AEDashboard from '../Roles/AE/Pages/AEDashboard'
import AEHome from '../Roles/AE/Components/AEHome'
import AEInvoiceReviewPage from '../Features/PurchaseBookingHKMaterial/AEInvoiceReviewPage'
import AEInvoiceApproval from '../Features/PurchaseBookingHKMaterial/AEInvoiceApproval'
import VendorCreationForm from '../Features/Vendor Creation Process/VendorCreationForm'
import VendorTable from '../Features/Vendor Creation Process/VendorsTable'
import ProcessPaymentPage from '../Features/Process For Payments/ProcessPaymentPage'
import TDSMapping from '../Features/Process of Auto JV for TDS Booking/Pages/TDSMapping'
import StatutorySetup from '../Features/Process of Auto JV for TDS Booking/Pages/StatutorySetup'
import ExpenseBookingPage from '../Features/Process of Auto JV for TDS Booking/Pages/ExpenseBooking'
import VendorLedger from '../Features/Process of Auto JV for TDS Booking/Pages/VendorLedger'
import FixedAssetPOsTable from '../Features/Process for Fixed Assets/Pages/FixedAssetsPOsTable'
import PHInvoiceHistory from '../Features/PurchaseBookingHKMaterial/PHInvoiceHistory'
import FixedAssetEntryPage from '../Features/Process for Fixed Assets/Pages/FixedAssetEntryPage'
import ComplianceTeamDashboard from '../Roles/Compliance Team/Pages/ComplianceTeamDashboard'
import ComplianceTeamHome from '../Roles/Compliance Team/Components/ComplianceTeamHome'
import ComplianceEntryPage from '../Features/Payment Entry For Statutory Compliances/Pages/ComplianceEntryPage'
import ComplianceTeamSubmittedEntries from '../Features/Payment Entry For Statutory Compliances/Pages/ComplianceTeamSubmittedEntries'
import ComplianceManagerHome from '../Roles/Compliance Manager/Components/ComplianceManagerHome'
import ComplianceManagerDashboard from '../Roles/Compliance Manager/Pages/ComplianceManagerDashboard'
import ComplianceManagerApprovalPage from '../Features/Payment Entry For Statutory Compliances/Pages/ComplianceManagerAprovalPage'
import AEPendingCompliancePage from '../Features/Payment Entry For Statutory Compliances/Pages/AEPendingCompliancePage'
import AEPaidCompliancePage from '../Features/Payment Entry For Statutory Compliances/Pages/AEPaidCompliancePage'
import PayrollTeamDashboard from '../Roles/Payroll Team/Pages/PayrollTeamDashboard'
import PayrollTeamHome from '../Roles/Payroll Team/Components/PayrollTeamHome'
import PayrollPaymentEntryPage from '../Features/Payment Entry for Salaries/Pages/PayrollPaymentEntryPage'
import PayrollTeamSubmittedEntriesPage from '../Features/Payment Entry for Salaries/Components/PayrollTeamSubmittedEntriesPage'
import AEPendingRequestsPage from '../Features/Payment Entry for Salaries/Pages/AEPendingRequestPage'
import GeneratePOPage from '../Features/Expense Booking other than Uniform and Materials/Pages/GeneratePOPage'
import MyPOsList from '../Features/Expense Booking other than Uniform and Materials/Pages/MyPOList'
import VendorUploadInvoicePage from '../Features/Expense Booking other than Uniform and Materials/Pages/VendorUploadInvoicePage'
import VendorPOListPage from '../Features/Expense Booking other than Uniform and Materials/Pages/VendorPoListPage'
import VendorMyInvoicesPage from '../Features/Expense Booking other than Uniform and Materials/Pages/VendorMyInvoicePage'
import InvoiceVerificationPage from '../Features/Expense Booking other than Uniform and Materials/Pages/InvoiceVerificationPage'
import FinancialHeadDashboard from '../Roles/Financial Head/Pages/FinancialHeadDashboard'
import FinancialHeadHome from '../Roles/Financial Head/Components/FinancialHeadHome'
import FinancialHeadInvoiceApprovalPage from '../Features/Expense Booking other than Uniform and Materials/Pages/FinancialHeadInvoiceApprovalPage'
import SubmitConveyancePage from '../Features/Process For Conveyance Booking/Pages/SubmitConveyancePage'
import MyConveyanceRequestsPage from '../Features/Process For Conveyance Booking/Pages/MyConveyanceRequestPage'
import ManagerConveyanceApprovalsPage from '../Features/Process For Conveyance Booking/Pages/ConveyanceApprovalPage'
import LinemanagerConveyanceFormPage from '../Features/Process For Conveyance Booking/Pages/LineManagerConveyanceFormPage'
import VPOperationsConveyanceApprovalPage from '../Features/Process For Conveyance Booking/Pages/VPOperationsConveyanceApprovalPage'
import VPConveyanceFormPage from '../Features/Process For Conveyance Booking/Pages/VPConveyanceFormPage'
import AEConveyanceApprovalPage from '../Features/Process For Conveyance Booking/Pages/AEConveyanceApprovalPage'
import AVPConveyanceApprovalPage from '../Features/Process For Conveyance Booking/Pages/AVPConveyanceApprovalPage'
import PHRequestApprovalPage from '../Features/Process For Prepaid Entry/Pages/PH/PHRequestsAprovalPage'
import POForm from '../Features/Process For Prepaid Entry/Pages/PH/POForm'
import PHGeneratePOPage from '../Features/Process For Prepaid Entry/Pages/PH/PhGeneratePOPage'
import InvoiceUploadForm from '../Features/Process For Prepaid Entry/Pages/Vendor/InvoiceUploadForm'
import VendorRequestsPage from '../Features/Process For Prepaid Entry/Pages/Vendor/VendorRequestsPage'
import VendorGenerateDCPage from '../Features/Process For Prepaid Entry/Pages/Vendor/VendorGenerateDCPage'
import DCPreviewPage from '../Features/Process For Prepaid Entry/Pages/Vendor/DCPreviewPage'
import POSummary from '../Features/Process For Prepaid Entry/Pages/PH/PoSummery'
import PInvoiceUploadForm from '../Features/Process For Prepaid Entry/Pages/Vendor/InvoiceUploadForm'
import VendorInvoiceForm from '../Features/Process For Prepaid Entry/Components/VendorInvoiceForm'
import VendorInvoicePage from '../Features/Process For Prepaid Entry/Pages/Vendor/VendorInvoicePage'
import VendorInvoicePreviewPage from '../Features/Process For Prepaid Entry/Pages/Vendor/VendorInvoicePreviewPage'
import MyInvoicesPage from '../Features/Process For Prepaid Entry/Pages/Vendor/MyInvoiceTable'
import PHInvoiceApprovalPage from '../Features/Process For Prepaid Entry/Pages/PH/PHInvoiceApprovalPage'
import BillingManagerHome from '../Roles/Billing Manager/Components/BillingManagerHome'
import BillngManagerDashboard from '../Roles/Billing Manager/Pages/BillingManagerDashboard'
import BillingManagerApprovalPage from '../Features/Process For Prepaid Entry/Pages/Billing Manager/BillingMnagerApprovalPage'

// ============== BILLING MODULE IMPORTS ==============
import BillingLayout from '../Features/Billing/Components/BillingLayout'
import BillingDashboard from '../Features/Billing/Pages/BillingDashboard'
import AutoBillingWizard from '../Features/Billing/Pages/AutoBilling/AutoBillingWizard'
import ProformaInvoices from '../Features/Billing/Pages/ProformaInvoices'
import ManualBilling from '../Features/Billing/Pages/ManualBilling/ManualBilling'
import RateCardPage from '../Features/Billing/Pages/RateCardPage'
import ArrearBillingPage from '../Features/Billing/Pages/ArrearBillingPage'
import ArrearBillingForm from '../Features/Billing/Pages/ArrearBillingForm'
import ArrearBillingInvoicePreview from '../Features/Billing/Pages/ArrearBillingInvoicePreview'
import BonusLeaveEncashmentList from '../Features/Billing/Bonus Leave Encashment/Pages/BonusLeaveEncashmentList'
import BonusLeaveEncashmentForm from '../Features/Billing/Bonus Leave Encashment/Pages/BonusLeaveEncashmentForm'
import BonusLeaveEncashmentCalculation from '../Features/Billing/Bonus Leave Encashment/Pages/BonusLeaveEncashmentCalculation'
import BonusLeaveEncashmentInvoicePreview from '../Features/Billing/Bonus Leave Encashment/Pages/BonusLeaveEncashmentInvoicePreview'
import IRNInvoices from '../Features/Billing/Pages/IRNInvoices'
// Placeholder imports for pages we'll build next
const InvoiceListPage = () => <div className="p-6">Invoice List - Coming Soon</div>
// ===================================================

import UploadStatementPage from '../Features/Process For Bank Reconcilation/Pages/UploadStatementPage'
import ReconciliationHistoryPage from '../Features/Process For Bank Reconcilation/Pages/ReconcilationHistoryPage'
import ViewReconciliationReportPage from '../Features/Process For Bank Reconcilation/Pages/ViewReconciliationReportPage'
import RentExpenseBookingPage from '../Features/Process For Rent Expense Booking/Pages/RentExpenseBookingPage'
import OperationExecutiveDashboard from '../Roles/Operation Executive/Pages/OperationExecutiveDashboard'
import OperationExecutiveHome from '../Roles/Operation Executive/Components/OperationExecutiveHome'
import OperationExecutiveReliverPage from '../Features/Process For Reliver Payments/Pages/OperationExecutiveReliverPage'
import OperationExecutiveMyRequestsPage from '../Features/Process For Reliver Payments/Pages/OperationExecutiveMyRequestsPage'
import LineManagerRelieverApprovalPage from '../Features/Process For Reliver Payments/Pages/LineManagerRelieverApprovalPage'
import AVPRelieverApprovalPage from '../Features/Process For Reliver Payments/Pages/AVPRelieverApprovalPage'
import VPRelieverApprovalPage from '../Features/Process For Reliver Payments/Pages/VPRelieverApprovalPage'
import AERelieverApprovalPage from '../Features/Process For Reliver Payments/Pages/AERelieverApprovalPage'
import GSTR2BRecoPage from '../Features/Process for GSTR2B Reconciliation Process/Pages/GSTR2BReco'
import GSTR2BRecoHistoryPage from '../Features/Process for GSTR2B Reconciliation Process/Pages/GSTR2BHistory'
import GSTR2BRecoReportPage from '../Features/Process for GSTR2B Reconciliation Process/Pages/GSTR2BRecoReportPage'
import ReconciliationStatement from '../Features/Process For Bank Reconcilation/Components/ReconciliationStatement'
import ReconciliationStatementPage from '../Features/Process For Bank Reconcilation/Pages/ReconciliationStatementPage'
import AttendanceUpload from '../Features/Billing/ATTENDANCE VERIFICATION AND STARTING PROCESS/Components/AttendenceUpload'
import AttendanceUploadPage from '../Features/Billing/ATTENDANCE VERIFICATION AND STARTING PROCESS/Pages/AttendenceuploadPage'
import MyUploadedAttendance from '../Features/Billing/ATTENDANCE VERIFICATION AND STARTING PROCESS/Pages/MyUploadAttendence'
import AttendencePayrollDashboard from '../Features/Billing/ATTENDANCE VERIFICATION AND STARTING PROCESS/Pages/AttendencePayrollDashboard'
import AttendancePunchingList from '../Features/Billing/ATTENDANCE VERIFICATION AND STARTING PROCESS/Pages/AttendencePunchingList'
import AttendanceDetails from '../Features/Billing/ATTENDANCE VERIFICATION AND STARTING PROCESS/Pages/AttendenceDetails'
import ManagerAdvanceRequest from '../Features/Advance Request/Pages/ManagerAdvanceRequest'
import ManagerMyRequests from '../Features/Advance Request/Pages/ManagerMyRequests'
import VPAdvanceRequestForm from '../Features/Advance Request/Pages/VPAdvanceRequestForm'
import VPMyRequest from '../Features/Advance Request/Pages/VPMyRequest'
import AEAdvanceApprovalPage from '../Features/Advance Request/Pages/AEAdvanceApprovalPage'
import VPReview from '../Features/Advance Settlement/Pages/VPReview'
import AEAdvanceSettlementApproval from '../Features/Advance Settlement/Pages/AEAdvanaceSettlementApprovalPage'
import AMAdvanceSettlementApproval from '../Features/Advance Settlement/Pages/AMAdvanceSettlementApprovalPage'
import LineManagerAdvanceSettlementForm from '../Features/Advance Settlement/Pages/LineManagerAdvanceSettlementForm'
import VPAdvanceSettlementForm from '../Features/Advance Settlement/Pages/VPAdvanceSettlementForm'
import ManagerAdvanceSettlementForm from '../Features/Advance Settlement/Pages/ManagerAdvanceSettlementForm'
import ComplianceTeamAdvanceSettlementForm from '../Features/Advance Settlement/Pages/ComplianceTeamAdvanceSettlementForm'
import ComplianceManagerAdvanceSettlementForm from '../Features/Advance Settlement/Pages/ComplianceManagerAdvanceSettlementForm'
import OperationExecutiveAdvanceSettlementForm from '../Features/Advance Settlement/Pages/OperationExecutiveAdvanceSettlementForm'
import AVPExpenseRequestsPage from '../Features/Advance Settlement/Pages/AVPExpenseRequestsPage'
import AVPAdvanceSettlementForm from '../Features/Advance Settlement/Pages/AVPAdvanceSettlementForm'
import ManagerAdvanceRequestForm from '../Features/Advance Request/Pages/ManagerAdvanceRequestForm'
import LineManagerMyRequests from '../Features/Advance Request/Pages/LineManagerMyRequests'
import ComplianceTeamAdvanceRequestForm from '../Features/Advance Request/Pages/ComplainceTeamAdvanceRequestForm'
import ComplianceTeamMyRequests from '../Features/Advance Request/Pages/ComplianceTeamMyRequests'
import ComplianceManagerAdvanceRequestForm from '../Features/Advance Request/Pages/ComplainceManagerAdvanceRquestForm'
import ComplianceManagerMyRequests from '../Features/Advance Request/Pages/ComplianceManagerMyRequests'
import PayrollTeamAdvanceRequestForm from '../Features/Advance Request/Pages/PayrollTeamAdvanceRequestform'
import PayrollTeamMyRequests from '../Features/Advance Request/Pages/PayrollTeamMyRequests'
import OperationExecutiveAdvanceRequestForm from '../Features/Advance Request/Pages/OperationExecutiveAdvanceRequestForm'
import OperationExecutiveMyRequests from '../Features/Advance Request/Pages/OperationExecutiveMyRequests'
import OperationExecutiveMyAdvanceRequests from '../Features/Advance Request/Pages/OperationExecutiveMyRequests'
import AccountManagerDashboard from '../Roles/Account Manager/Pages/AccountManagerDashboard'
import AccountManagerHome from '../Roles/Account Manager/Components/AccountManagerHome'

import ReportsDashboard from '../Features/Reports/Pages/ReportsDashboard'
import PLReportPage from '../Features/Reports/ProfitAndLossReports/Pages/PLReportPage'
import TDS26ASRecoPage from '../Features/Reports/26 AS Reco/Pages/TDS26ASRecoPage'
import AMInvoiceReviewPage from '../Features/PurchaseBookingHKMaterial/Account Manager/AccountManagerInvoiceReviewPage'
import AMInvoiceApproval from '../Features/PurchaseBookingHKMaterial/Account Manager/AccountManagerPurchaseEntryPage'
import AMFixedAssetEntryPage from '../Features/PurchaseBookingHKMaterial/Account Manager/AccountManagerFixedAssetEntryPage'
import ChartOfAccountsDashboard from '../Features/Master/Pages/ChartOfAccountsDashboard'
import ClientLedgerPage from '../Features/Master/Billing Masters/Client Ledgers/Pages/ClientLedgerPage'
import HouseKeepingRevenueLedgerPage from '../Features/Master/Billing Masters/Revenue Ledger/Pages/HouseKeepingRevenueLedgerPage'
import HouseKeepingExemptRevenueLedgerPage from '../Features/Master/Billing Masters/Revenue Ledger/Pages/HouseKeepingExemptRevenueLedgerPage'
import ServiceChargesRevenueLedgerPage from '../Features/Master/Billing Masters/Revenue Ledger/Pages/ServiceChargesRevenueLedgerPage'
import OverseasConsultancyRevenueLedgerPage from '../Features/Master/Billing Masters/Revenue Ledger/Pages/OverseasConsultancyRevenueLedgerPage'
import HKMaterialRevenueLedgerPage from '../Features/Master/Billing Masters/Revenue Ledger/Pages/HKMaterialRevenueLedgerPage'
import CleaningConsumableRevenueLedgerPage from '../Features/Master/Billing Masters/Revenue Ledger/Pages/CleaningConsumableRevenueLedgerPage'
import DeepCleaningRevenueLedgerPage from '../Features/Master/Billing Masters/Revenue Ledger/Pages/DeepCleaningRevenueLedgerPage'
import RentOnMachineryRevenueLedgerPage from '../Features/Master/Billing Masters/Revenue Ledger/Pages/RentOnMachineryRevenueLedgerPage'
import ManpowerServicesRevenueLedgerPage from '../Features/Master/Billing Masters/Revenue Ledger/Pages/ManpowerServicesRevenueLedgerPage'
import PestControlRevenueLedgerPage from '../Features/Master/Billing Masters/Revenue Ledger/Pages/PestControlRevenueLedgerPage'
import RoundOffRevenueLedgerPage from '../Features/Master/Billing Masters/Revenue Ledger/Pages/RoundOffRevenueLedgerPage'
import EmployeeLedgerPage from '../Features/Master/EmployeeAdvanceAndSettlement/Pages/EmployeeLedgerPage'
import ProcessOfPaymentVendorPage from '../Features/Master/Process Of Payments/Pages/ProcessOfPaymentVendorPage'
import TDSLedgerPage from '../Features/Master/Auto JV for TDS Booking/Pages/TDSLedgerPage'
import BankLedgerPage from '../Features/Master/Bank Ledger/Pages/BankLedgerPage'
import TravelExpenseLedgerPage from '../Features/Master/EmployeeAdvanceAndSettlement/Expense Heads/Travel Expense/Pages/TravelExpenseLedgerPage'
import FoodRefreshmentLedgerPage from '../Features/Master/EmployeeAdvanceAndSettlement/Expense Heads/FoodsAndRefreshments/Pages/FoodRefreshmentLedgerPage'
import OfficeSuppliesLedgerPage from '../Features/Master/EmployeeAdvanceAndSettlement/Expense Heads/Office Supplies/Pages/OfficeSuppliesLedgerPage'
import ConveyancePayblePage from '../Features/Master/Conveyance/Pages/ConveyancePayblePage'
import ConveyanceExpenseLedgerPage from '../Features/Master/Conveyance/Pages/ConveyanceExpenseLedgerPage'
import RelieverPaymentPage from '../Features/Master/Reliever/Pages/RelieverPaymentPage'
import RelieverLiabilityLedgerPage from '../Features/Master/Reliever/Pages/RelieverLiabilityLedgerPage'
import RentExpenseBookingLedgerPage from '../Features/Master/Rent Expense/Pages/RentExpenseBookingLedgerPage'
import GSTLedgersPage from '../Features/Master/GST/Pages/GSTLedgerPage'
import CGSTInputLedgerPage from '../Features/Master/GST/Pages/CGSTInputLedgerPage'
import SGSTInputLedgerPage from '../Features/Master/GST/Pages/SGSTInputLedgerPage'
import IGSTInputLedgerPage from '../Features/Master/GST/Pages/IGSTInputLedgerPage'
import RentVendorLedgerPage from '../Features/Master/Rent Vendor/Pages/RentVendorLedgerPage'
import HKVendorLedgerPage from '../Features/Master/Process For HK Material/Pages/HKVendorLedgerPage'
import FixedAssetLedgerPage from '../Features/Master/Process for Fixed Assets/Pages/FixedAssetLedgerPage'
import FAVendorLedgerPage from '../Features/Master/Process for Fixed Assets/Pages/FAVendorLedgerPage'
import UniformPrepaidExpenseLedger from '../Features/Master/Process of Prepaid/Pages/UniformPrepaidExpenseLedgerPage'
import UniformExpenseLedgerPage from '../Features/Master/Process of Prepaid/Pages/UniformExpenseLedgerPage'
import PrepaidUniformVendorLedgerPage from '../Features/Master/Process of Prepaid/Pages/PrepaidUniformVendorLedgerPage'
import UnifiedVendorLedgerPage from '../Features/Master/Pages/UnifiedVendorLedgerPage'
import HKMaterialsExpenseLedgerPage from '../Features/Master/Components/HKMaterialExpenseLedgerPage'
import TdsLedgerPage from '../Features/Master/TDSLedger/Page/TDSLedgerPage'
import GenericExpenseLedger from '../Features/Master/Professional Fes and Other Fees Ledger/Pages/GenericLedgerPage'
import SalaryWagesLedgerPage from '../Features/Master/Payment Entry For Salaries/Expense/Pages/SalaryWagesLedger'
import SalaryPayableLedger from '../Features/Master/Payment Entry For Salaries/Liability/Pages/SalaryPaybleLedger'
import PFContributionLedgerPage from '../Features/Master/Payment Entry For Salaries/Expense/Pages/PFContributionLedgerPage'
import PFPayableLedgerPage from '../Features/Master/Payment Entry For Salaries/Liability/Pages/PFPayableLedgerPage'
import ESICContributionLedgerPage from '../Features/Master/Payment Entry For Salaries/Expense/Pages/ESICContributionLedgerPage'
import ESICPayableLedgerPage from '../Features/Master/Payment Entry For Salaries/Liability/Pages/ESICPayableLedgerPage'
import LWFContributionLedgerPage from '../Features/Master/Payment Entry For Salaries/Expense/Pages/LWFContributionLedgerPage'
import LWFPayableLedgerPage from '../Features/Master/Payment Entry For Salaries/Liability/Pages/LWFPayableLedgerPage'
import LeaveProvisionExpenseLedgerPage from '../Features/Master/Payment Entry For Salaries/Expense/Pages/LeaveProvisionExpenseLedgerPage'
import LeaveEncashmentProvisionLedgerPage from '../Features/Master/Payment Entry For Salaries/Liability/Pages/LeaveEncashmentProvisionLedger'
import OtherDeductionsLedgerPage from '../Features/Master/Payment Entry For Salaries/Expense/Pages/OtherDeductionsLedgerPage'
import EmployeePFPayableLedgerPage from '../Features/Master/Payment Entry For Salaries/Liability/Pages/EmployeePFPayableLedgerPage'
import EmployeeESICPayableLedgerPage from '../Features/Master/Payment Entry For Salaries/Liability/Pages/EmployeeESICPayableLedgerPage'
import EmployeeLWFPayableLedgerPage from '../Features/Master/Payment Entry For Salaries/Liability/Pages/EmployeeLWFPayableLedgerPage'
import ProfessionalTaxPayableLedgerPage from '../Features/Master/Payment Entry For Salaries/Liability/Pages/ProfessionalTaxPayableLedgerPage'
import BonusProvisionExpenseLedgerPage from '../Features/Master/Payment Entry For Salaries/Expense/Pages/BonusProvisionExpenseLedgerPage'
import BonusExpenseLedgerPage from '../Features/Master/Payment Entry For Salaries/Expense/Pages/BonusProvisionExpenseLedgerPage'
import TDSReceivableAssetLedgerPage from '../Features/Master/TDS Receivable/Pages/TDSReceivableLedgerPage'
import AVPAdvanceRequestForm from '../Features/Advance Request/Pages/AVPAdvanceRequestForm'
import AVPMyAdvanceRequests from '../Features/Advance Request/Pages/AVPMyAdvanceRequests'
import AVPAdvanceRequestApproval from '../Features/Advance Request/AVPAdvanceRequestApproval'
// ============== BILLING LEDGERS IMPORTS (11 Ledgers) ==============
import {
  HKChargesLedgerPage,
  ManpowerLedgerPage,
  HKMaterialLedgerPage,
  MachineryRentLedgerPage,
  CGSTLedgerPage,
  SGSTLedgerPage,
  IGSTLedgerPage,
  TDSPayableLedgerPage,
  TDSReceivableLedgerPage,
  ServiceTaxLedgerPage,
  RoundOffLedgerPage,
} from '../Features/Billing/Ledgers'
import AVPDashboard from '../Roles/AVP Opearations/Pages/AVPDashboard'
import AVPHome from './../Roles/AVP Opearations/Components/AVPHome';
// ============== NON-PO EXPENSE TRACKING IMPORTS ==============
import EmployeeNonPoExpenseForm from '../Features/Non PO Expense/Pages/EmployeeNonPoExpenseForm'
import EmployeeNonPoMyRequests from '../Features/Non PO Expense/Pages/EmployeeNonPoMyRequests'
import EmployeeNonPoExpenseEditWrapper from '../Features/Non PO Expense/Pages/EmployeeNonPoExpenseEditWrapper'
import OENonPoExpenseForm from '../Features/Non PO Expense/Pages/OENonPoExpenseForm'
import OENonPoMyRequests from '../Features/Non PO Expense/Pages/OENonPoMyRequests'
import OENonPoExpenseEditWrapper from '../Features/Non PO Expense/Pages/OENonPoExpenseEditWrapper'
import RHNonPoExpenseForm from '../Features/Non PO Expense/Pages/RHNonPoExpenseForm'
import RHNonPoMyRequests from '../Features/Non PO Expense/Pages/RHNonPoMyRequests'
import RHNonPoExpenseEditWrapper from '../Features/Non PO Expense/Pages/RHNonPoExpenseEditWrapper'
import AVPNonPoExpenseForm from '../Features/Non PO Expense/Pages/AVPNonPoExpenseForm'
import AVPNonPoMyRequests from '../Features/Non PO Expense/Pages/AVPNonPoMyRequests'
import AVPNonPoExpenseEditWrapper from '../Features/Non PO Expense/Pages/AVPNonPoExpenseEditWrapper'
import RHNonPoApprovalPage from '../Features/Non PO Expense/Pages/RHNonPoApprovalPage'
import AVPNonPoApprovalPage from '../Features/Non PO Expense/Pages/AVPNonPoApprovalPage'
import VPNonPoApprovalPage from '../Features/Non PO Expense/Pages/VPNonPoApprovalPage'
import AENonPoApprovalPage from '../Features/Non PO Expense/Pages/AENonPoApprovalPage'
import AMNonPoApprovalPage from '../Features/Non PO Expense/Pages/AMNonPoApprovalPage'
import NonPoExpenseLedgerPage from '../Features/Master/Non PO/Expense/Pages/NonPoExpenseLedgerPage'
import NonPoLiabilityLedgerPage from '../Features/Master/Non PO/Liability/Pages/NonPoLiabilityLedgerPage'
// =============================================================
// =================================================================

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/login" replace />,
  },
  {
    path: '/login',
    element: (
      <AuthLayout>
        <Login />
      </AuthLayout>
    ),
    errorElement: <h1>Page Not Found!</h1>,
  },
  // ***********************************Employee***************************************************************
  {
    path: '/dashboard/employee',
    element: (
      <ProtectedRoute allowedRoles={['employee', 'operation-executive', 'operation-manager', 'supervisor']}>
        <EmployeeDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <EmployeeHome />,
      },
      {
        path: 'advance-request',
        element: <AdvanceRequestForm />,
      },
      {
        path: 'my-requests',
        element: <EmployeeMyRequests />,
      },
      {
        path: 'advance-settlement',
        element: <EmployeeAdvanceSettlementPage />,
      },
      {
        path: 'my-settelment-requests',
        element: <MySettlements />,
      },
      {
        path: 'conveyance-form',
        element: <SubmitConveyancePage />,
      },
      {
        path: 'my-conveyance-requests',
        element: <MyConveyanceRequestsPage />,
      },
      {
        path: 'reliver-form',
        element: <OperationExecutiveReliverPage />,
      },
      {
        path: 'my-reliver-requests',
        element: <OperationExecutiveMyRequestsPage />,
      },
      {
        path: 'non-po-expense-request',
        element: <EmployeeNonPoExpenseForm />,
      },
      {
        path: 'non-po-expense-request/edit/:claimId',
        element: <EmployeeNonPoExpenseEditWrapper />,
      },
      {
        path: 'my-non-po-requests',
        element: <EmployeeNonPoMyRequests />,
      },
    ],
  },

  // ****************************Line Manager*********************************
  {
    path: '/dashboard/line-manager',
    element: (
      <ProtectedRoute allowedRoles={['line-manager']}>
        <LineManagerDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <LineManagerHome />,
      },
      {
        path: 'advance-request',
        element: <ManagerAdvanceRequest />,
      },
      {
        path: 'my-requests',
        element: <LineManagerMyRequests />,
      },
      {
        path: 'advance-approval',
        element: <ManagerApproval />,
      },
      {
        path: 'advance-settelment',
        element: <ExpenseRequestsPage />,
      },
      {
        path: 'conveyance-approval',
        element: <ManagerConveyanceApprovalsPage />,
      },
      {
        path: 'conveyance-form',
        element: <LinemanagerConveyanceFormPage />,
      },
      {
        path: 'my-conveyance-requests',
        element: <MyConveyanceRequestsPage />,
      },
      {
        path: 'line-manager-reliever-approval',
        element: <LineManagerRelieverApprovalPage />,
      },
      {
        path: 'submit-advance-settlement',
        element: <LineManagerAdvanceSettlementForm />,
      },
      {
        path: 'my-settelment-requests',
        element: <MySettlements />,
      },
    ],
  },
  // *******************************Regional Head*********************************
  {
    path: '/dashboard/regional-head',
    element: (
      <ProtectedRoute allowedRoles={['regional-head']}>
        <LineManagerDashboard />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <LineManagerHome /> },
      { path: 'advance-request', element: <ManagerAdvanceRequest /> },
      { path: 'my-requests', element: <LineManagerMyRequests /> },
      { path: 'advance-approval', element: <ManagerApproval /> },
      { path: 'advance-settelment', element: <ExpenseRequestsPage /> },
      { path: 'conveyance-approval', element: <ManagerConveyanceApprovalsPage /> },
      { path: 'conveyance-form', element: <LinemanagerConveyanceFormPage /> },
      { path: 'my-conveyance-requests', element: <MyConveyanceRequestsPage /> },
      { path: 'line-manager-reliever-approval', element: <LineManagerRelieverApprovalPage /> },
      { path: 'submit-advance-settlement', element: <LineManagerAdvanceSettlementForm /> },
      { path: 'my-settelment-requests', element: <MySettlements /> },
      { path: 'non-po-expense-request', element: <RHNonPoExpenseForm /> },
      { path: 'non-po-expense-request/edit/:claimId', element: <RHNonPoExpenseEditWrapper /> },
      { path: 'my-non-po-requests', element: <RHNonPoMyRequests /> },
      { path: 'non-po-expense-approvals', element: <RHNonPoApprovalPage /> },
    ],
  },

  // *******************************AVP Operations*********************************
  {
    path: '/dashboard/avp-operations',
    element: (
      <ProtectedRoute allowedRoles={['avp-operations']}>
        <AVPDashboard />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <AVPHome /> },
      { path: 'advance-request', element: <AVPAdvanceRequestForm /> },
      { path: 'my-requests', element: <AVPMyAdvanceRequests /> },
      { path: 'advance-approval', element: <AVPAdvanceRequestApproval /> },
      { path: 'advance-settelment', element: <AVPExpenseRequestsPage /> },
      { path: 'submit-advance-settlement', element: <AVPAdvanceSettlementForm /> },
      { path: 'my-settelment-requests', element: <MySettlements /> },
      { path: 'avp-reliever-approval', element: <AVPRelieverApprovalPage /> },
      { path: 'conveyance-approval', element: <AVPConveyanceApprovalPage /> },
      { path: 'conveyance-form', element: <SubmitConveyancePage /> },
      { path: 'my-conveyance-requests', element: <MyConveyanceRequestsPage /> },
      { path: 'non-po-expense-request', element: <AVPNonPoExpenseForm /> },
      { path: 'non-po-expense-request/edit/:claimId', element: <AVPNonPoExpenseEditWrapper /> },
      { path: 'my-non-po-requests', element: <AVPNonPoMyRequests /> },
      { path: 'non-po-expense-approvals', element: <AVPNonPoApprovalPage /> },
    ],
  },
  // *******************************VP Operations***********************************
  {
    path: '/dashboard/vp-operations',
    element: (
      <ProtectedRoute allowedRoles={['vp-operations']}>
        <VPDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <VPHome />,
      },
      {
        path: 'advance-request',
        element: <VPAdvanceRequestForm />,
      },
      {
        path: 'advance-settlement-approval',
        element: <VPReview />,
      },
      {
        path: 'my-requests',
        element: <VPMyRequest />,
      },
      {
        path: 'vp-advance-approval',
        element: <VPApproval />,
      },
      {
        path: 'vp-conveyance-approval',
        element: <VPOperationsConveyanceApprovalPage />,
      },
      {
        path: 'conveyance-form',
        element: <VPConveyanceFormPage />,
      },
      {
        path: 'my-conveyance-requests',
        element: <MyConveyanceRequestsPage />,
      },
      {
        path: 'reliever-approval-vp-operation-page',
        element: <VPRelieverApprovalPage />,
      },
      {
        path: 'submit-advance-settlement',
        element: <VPAdvanceSettlementForm />,
      },
      {
        path: 'my-settelment-requests',
        element: <MySettlements />,
      },
      {
        path: 'non-po-expense-approvals',
        element: <VPNonPoApprovalPage />,
      },
    ],
  },
  // ************************************Supervisor********************************************
  {
    path: '/dashboard/supervisor',
    element: (
      <ProtectedRoute allowedRoles={['supervisor']}>
        <SupervisorDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <SupervisorHome />,
      },
      {
        path: 'material-request-form',
        element: <MaterialRequestForm />,
      },
    ],
  },
  // *************************************Manager********************************************
  {
    path: '/dashboard/manager',
    element: (
      <ProtectedRoute allowedRoles={['manager']}>
        <ManagerDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <ManagerHome />,
      },
      {
        path: 'advance-request',
        element: <ManagerAdvanceRequestForm />,
      },
      {
        path: 'my-requests',
        element: <ManagerMyRequests />,
      },
      {
        path: 'material-request-approval',
        element: <MaterialRequestApprovalTable />,
      },
      {
        path: 'create-statutory-details',
        element: <StatutorySetup />,
      },
      {
        path: 'generate-po',
        element: <GeneratePOPage />,
      },
      {
        path: 'my-po',
        element: <MyPOsList />,
      },
      {
        path: 'invoice-verification',
        element: <InvoiceVerificationPage />,
      },
      {
        path: 'submit-advance-settlement',
        element: <ManagerAdvanceSettlementForm />,
      },
      {
        path: 'my-settelment-requests',
        element: <MySettlements />,
      },
    ],
  },
  // *************************************Project Head********************************************
  {
    path: '/dashboard/ph',
    element: (
      <ProtectedRoute allowedRoles={['ph']}>
        <PHDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <PHHome />,
      },
      {
        path: 'material-approval-requests',
        element: <ProjectHeadApprovalTable />,
      },
      {
        path: 'po-form',
        element: <PurchaseOrderForm />,
      },
      {
        path: 'invoice-review',
        element: <PHInvoiceReview />,
      },
      {
        path: 'invoice-history',
        element: <PHInvoiceHistory />,
      },
      {
        path: 'procurement-approval-requests',
        element: <PHRequestApprovalPage />,
      },
      {
        path: 'procurement-po-form',
        element: <PHGeneratePOPage />,
      },
      {
        path: 'procurement-invoice-review',
        element: <PHInvoiceApprovalPage />,
      },
    ],
  },
  // *************************************Vendor********************************************
  {
    path: '/dashboard/vendor',
    element: (
      <ProtectedRoute allowedRoles={['vendor']}>
        <VendorDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <VendorHome />,
      },
      {
        path: 'material-requests',
        element: <MaterialRequestTable />,
      },
      {
        path: 'dc-form',
        element: <GenerateDCForm />,
      },
      {
        path: 'my-dc',
        element: <VendorDCPage />,
      },
      {
        path: 'dc-upload',
        element: <DCUpload />,
      },
      {
        path: 'invoice-upload',
        element: <VendorInvoiceUpload />,
      },
      {
        path: 'my-invoices',
        element: <MyInvoiceUpload />,
      },
      {
        path: 'fixed-assets-purchase-orders',
        element: <FixedAssetPOsTable />,
      },
      {
        path: 'onetime-expense-professional-fees-po',
        element: <VendorPOListPage />,
      },
      {
        path: 'onetime-expense-professional-fees-upload-invoice',
        element: <VendorUploadInvoicePage />,
      },
      {
        path: 'my-invoice-page',
        element: <VendorMyInvoicesPage />,
      },
      {
        path: 'procurement-po',
        element: <VendorRequestsPage />,
      },
      {
        path: 'generate-dc-procurement',
        element: <VendorGenerateDCPage />,
      },
      {
        path: 'dc-preview-page',
        element: <DCPreviewPage />,
      },
      {
        path: 'po-preview',
        element: <POSummary />,
      },
      {
        path: 'procurement-my-dc',
        element: <VendorDCPage />,
      },
      {
        path: 'invoice-upload-form',
        element: <VendorInvoicePage />,
      },
      {
        path: 'vendor-invoice-preview',
        element: <VendorInvoicePreviewPage />,
      },
      {
        path: 'procurement-my-invoiice-table',
        element: <MyInvoicesPage />,
      },
    ],
  },
  // ****************************************AE************************************************************
  {
    path: 'dashboard/ae',
    element: (
      <ProtectedRoute allowedRoles={['ae']}>
        <AEDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <AEHome />,
      },
      {
        path: 'advance-approval-requests',
        element: <AEAdvanceApprovalPage />,
      },
      {
        path: 'advance-settlement-requests',
        element: <AEAdvanceSettlementApproval />,
      },
      {
        path: 'non-po-expense-approvals',
        element: <AENonPoApprovalPage />,
      },
      {
        path: 'invoice-review',
        element: <AEInvoiceReviewPage />,
      },

      {
        path: 'vendor-creation',
        element: <VendorCreationForm />,
      },
      {
        path: 'vendor-list',
        element: <VendorTable />,
      },
      {
        path: 'process-payments',
        element: <ProcessPaymentPage />,
      },

      {
        path: 'map-tds',
        element: <TDSMapping />,
      },
      {
        path: 'expense-booking',
        element: <ExpenseBookingPage />,
      },
      {
        path: 'vendor-ledger-page',
        element: <VendorLedger />,
      },

      {
        path: 'pending-compliance-requests',
        element: <AEPendingCompliancePage />,
      },
      {
        path: 'paid-compliance-page',
        element: <AEPaidCompliancePage />,
      },
      {
        path: 'salaries-pending-approvals',
        element: <AEPendingRequestsPage />,
      },
      {
        path: 'conveyance-approval',
        element: <AEConveyanceApprovalPage />,
      },
      {
        path: 'reliever-approval',
        element: <AERelieverApprovalPage />,
      },
    ],
  },

  // *********************************************Compliance Team*********************************

  {
    path: 'dashboard/compliance-team',
    element: (
      <ProtectedRoute allowedRoles={['compliance-team']}>
        <ComplianceTeamDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <ComplianceTeamHome />,
      },
      {
        path: 'advance-request',
        element: <ComplianceTeamAdvanceRequestForm />,
      },
      {
        path: 'my-requests',
        element: <ComplianceTeamMyRequests />,
      },
      {
        path: 'compliance-entry-form',
        element: <ComplianceEntryPage />,
      },
      {
        path: 'submitted-entries',
        element: <ComplianceTeamSubmittedEntries />,
      },
      {
        path: 'submit-advance-settlement',
        element: <ComplianceTeamAdvanceSettlementForm />,
      },
      {
        path: 'my-settelment-requests',
        element: <MySettlements />,
      },
    ],
  },

  // *************************************Compliance Manager******************************************

  {
    path: 'dashboard/compliance-manager',
    element: (
      <ProtectedRoute allowedRoles={['compliance-manager']}>
        <ComplianceManagerDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <ComplianceManagerHome />,
      },
      {
        path: 'advance-request',
        element: <ComplianceManagerAdvanceRequestForm />,
      },
      {
        path: 'my-request',
        element: <ComplianceManagerMyRequests />,
      },
      {
        path: 'statutory-compliances-requests',
        element: <ComplianceManagerApprovalPage />,
      },
      {
        path: 'submit-advance-settlement',
        element: <ComplianceManagerAdvanceSettlementForm />,
      },
      {
        path: 'my-settelment-requests',
        element: <MySettlements />,
      },
    ],
  },
  // ******************************************Payroll Team***********************************************
  {
    path: 'dashboard/payroll-team',
    element: (
      <ProtectedRoute allowedRoles={['payroll-team']}>
        <PayrollTeamDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <PayrollTeamHome />,
      },
      {
        path: 'advance-request',
        element: <PayrollTeamAdvanceRequestForm />,
      },
      {
        path: 'my-request',
        element: <PayrollTeamMyRequests />,
      },
      {
        path: 'payroll-payment-entry',
        element: <PayrollPaymentEntryPage />,
      },
      {
        path: 'my-entries',
        element: <PayrollTeamSubmittedEntriesPage />,
      },
      {
        path: 'attendence-dashboard',
        element: <AttendencePayrollDashboard />,
      },
      {
        path: 'attendence-puncing-list/:siteId/:month',
        element: <AttendancePunchingList />,
      },
      {
        path: 'punching-list/:siteId/:month',
        element: <AttendanceDetails />,
      },
    ],
  },
  // ****************************************Financial Head*********************************************
  {
    path: 'dashboard/financial-head',
    element: (
      <ProtectedRoute allowedRoles={['financial-head']}>
        <FinancialHeadDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <FinancialHeadHome />,
      },
      {
        path: 'invoice-approval',
        element: <FinancialHeadInvoiceApprovalPage />,
      },
    ],
  },
  // ***********************************Billing Manager**********************************************
  {
    path: 'dashboard/billing-manager',
    element: (
      <ProtectedRoute allowedRoles={['billing-manager']}>
        <BillngManagerDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <BillingManagerHome />,
      },
      {
        path: 'procurement-invoice-approval',
        element: <BillingManagerApprovalPage />,
      },
      {
        path: 'upload-statement-page',
        element: <UploadStatementPage />,
      },
      {
        path: 'reconciliation-history',
        element: <ReconciliationHistoryPage />,
      },
      {
        path: 'reconciliation-report-page/:id',
        element: <ViewReconciliationReportPage />,
      },
      {
        path: 'rent-expense-booking',
        element: <RentExpenseBookingPage />,
      },
      {
        path: 'gstr-reco-process',
        element: <GSTR2BRecoPage />,
      },
      {
        path: 'gsr2b-history-page',
        element: <GSTR2BRecoHistoryPage />,
      },
      {
        path: 'gstr2b-report',
        element: <GSTR2BRecoReportPage />,
      },
      {
        path: 'bank-reconciliation-page',
        element: <ReconciliationStatementPage />,
      },
      // ============== BILLING MODULE ROUTES ==============
      {
        path: 'billing-dashboard',
        element: <BillingDashboard />,
      },
      {
        path: 'auto-billing',
        element: <AutoBillingWizard />,
      },
      {
        path: 'manual-billing',
        element: <ManualBilling />,
      },
      {
        path: 'arrear-billing',
        element: <ArrearBillingPage />,
      },
      {
        path: 'arrear-billing/form',
        element: <ArrearBillingForm />,
      },
      {
        path: 'arrear-billing/invoice-preview',
        element: <ArrearBillingInvoicePreview />,
      },
      {
        path: 'bonus-leave-encashment',
        element: <BonusLeaveEncashmentList />,
      },
      {
        path: 'bonus-leave-encashment/form',
        element: <BonusLeaveEncashmentForm />,
      },
      {
        path: 'bonus-leave-encashment/calculation',
        element: <BonusLeaveEncashmentCalculation />,
      },
      {
        path: 'bonus-leave-encashment/invoice-preview',
        element: <BonusLeaveEncashmentInvoicePreview />,
      },
      {
        path: 'rate-card',
        element: <RateCardPage />,
      },
      {
        path: 'proforma-invoices',
        element: <ProformaInvoices />,
      },
      {
        path: 'irn-invoices',
        element: <IRNInvoices />,
      },
      {
        path: 'invoice-list',
        element: <InvoiceListPage />,
      },
    ],
  },
  // ****************************Operation Executive***************************
  {
    path: 'dashboard/operation-executive',
    element: (
      <ProtectedRoute allowedRoles={['operation-executive']}>
        <OperationExecutiveDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <OperationExecutiveHome />,
      },
      {
        path: 'advance-request',
        element: <OperationExecutiveAdvanceRequestForm />,
      },
      {
        path: 'my-request',
        element: <OperationExecutiveMyAdvanceRequests />,
      },
      {
        path: 'oe-reliver-form',
        element: <OperationExecutiveReliverPage />,
      },
      {
        path: 'my-requests',
        element: <OperationExecutiveMyRequestsPage />,
      },
      {
        path: 'attendence-upload',
        element: <AttendanceUploadPage />,
      },
      {
        path: 'my-uploaded-attendence',
        element: <MyUploadedAttendance />,
      },
      {
        path: 'submit-advance-settlement',
        element: <OperationExecutiveAdvanceSettlementForm />,
      },
      {
        path: 'my-settelment-requests',
        element: <MySettlements />,
      },
      {
        path: 'non-po-expense-request',
        element: <OENonPoExpenseForm />,
      },
      {
        path: 'non-po-expense-request/edit/:claimId',
        element: <OENonPoExpenseEditWrapper />,
      },
      {
        path: 'my-non-po-requests',
        element: <OENonPoMyRequests />,
      },
    ],
  },
  // *************************Account Manager***************************************
  {
    path: '/dashboard/account-manager',
    element: (
      <ProtectedRoute allowedRoles={['account-manager']}>
        <AccountManagerDashboard />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <AccountManagerHome />,
      },
      {
        path: 'invoice-review',
        element: <AMInvoiceReviewPage />,
      },
      {
        path: 'invoice-purchase-entry/:id',
        element: <AMInvoiceApproval />,
      },
      {
        path: 'fixed-asset-entry/:invoiceId',
        element: <AMFixedAssetEntryPage />,
      },
      {
        path: 'gl-master',
        element: <ChartOfAccountsDashboard />,
      },
      {
        path: 'reports',
        element: <ReportsDashboard />,
      },
      {
        path: 'tds-26as-reco',
        element: <TDS26ASRecoPage />,
      },
      {
        path: 'advance-settlement-requests',
        element: <AMAdvanceSettlementApproval />,
      },
      {
        path: 'non-po-expense-approvals',
        element: <AMNonPoApprovalPage />,
      },
      {
        path: 'non-po-expense-ledger',
        element: <NonPoExpenseLedgerPage />,
      },
      {
        path: 'non-po-liability-ledger',
        element: <NonPoLiabilityLedgerPage />,
      },
      // ************************************Master Dummy********************************************
      // Client Ledger Route
      {
        path: 'client-ledger/:clientCode',
        element: <ClientLedgerPage />,
      },
      // Revenue Ledger Routes
      {
        path: 'revenue-ledger/R1001001',
        element: <HouseKeepingRevenueLedgerPage />,
      },
      {
        path: 'revenue-ledger/R1001002',
        element: <HouseKeepingExemptRevenueLedgerPage />,
      },
      {
        path: 'revenue-ledger/R1001003',
        element: <ServiceChargesRevenueLedgerPage />,
      },
      {
        path: 'revenue-ledger/R1001004',
        element: <OverseasConsultancyRevenueLedgerPage />,
      },
      {
        path: 'revenue-ledger/R1001005001',
        element: <HKMaterialRevenueLedgerPage />,
      },
      {
        path: 'revenue-ledger/R1001005002',
        element: <CleaningConsumableRevenueLedgerPage />,
      },
      {
        path: 'revenue-ledger/R1001007',
        element: <DeepCleaningRevenueLedgerPage />,
      },
      {
        path: 'revenue-ledger/R1001008',
        element: <RentOnMachineryRevenueLedgerPage />,
      },
      {
        path: 'revenue-ledger/R1001009',
        element: <ManpowerServicesRevenueLedgerPage />,
      },
      {
        path: 'revenue-ledger/R1001010',
        element: <PestControlRevenueLedgerPage />,
      },
      {
        path: 'revenue-ledger/R2001001',
        element: <RoundOffRevenueLedgerPage />,
      },
      {
        path: 'revenue-ledger/:accountCode',
        element: <HouseKeepingRevenueLedgerPage />,
      },
      // Add Employee Ledger Route
      {
        path: 'ledger/:accountCode',
        element: <EmployeeLedgerPage />,
      },
      // Vendor Ledger Account
      {
        path: 'vendor-ledger/:accountCode',
        element: <UnifiedVendorLedgerPage />,
      },
      {
        path: 'tds-ledger/:sectionCode',
        element: <TdsLedgerPage />,
      },
      {
        path: 'bank-ledger/:accountCode',
        element: <BankLedgerPage />,
      },
      {
        path: 'travel-expense-ledger/:accountCode?',
        element: <TravelExpenseLedgerPage />,
      },
      {
        path: 'food-refreshment-ledger/:accountCode?',
        element: <FoodRefreshmentLedgerPage />,
      },
      {
        path: 'office-supplies-ledger/:accountCode?',
        element: <OfficeSuppliesLedgerPage />,
      },
      {
        path: 'conveyance-payable-ledger',
        element: <ConveyancePayblePage />,
      },
      {
        path: 'conveyance-expense-ledger',
        element: <ConveyanceExpenseLedgerPage />,
      },
      {
        path: 'reliever-payment-page',
        element: <RelieverPaymentPage />,
      },
      {
        path: 'reliever-liability-ledger',
        element: <RelieverLiabilityLedgerPage />,
      },
      {
        path: 'rent-expense-account',
        element: <RentExpenseBookingLedgerPage />,
      },
      {
        path: 'cgst-input-ledger',
        element: <CGSTInputLedgerPage />,
      },
      {
        path: 'sgst-input-ledger',
        element: <SGSTInputLedgerPage />,
      },
      {
        path: 'igst-input-ledger',
        element: <IGSTInputLedgerPage />,
      },
      {
        path: 'rent-vendor-ledger/:accountCode',
        element: <RentVendorLedgerPage />,
      },
      {
        path: 'hk-vendor-ledger/:accountCode',
        element: <HKVendorLedgerPage />,
      },
      {
        path: 'fixed-asset-ledger/:accountCode',
        element: <FixedAssetLedgerPage />,
      },
      {
        path: 'fa-vendor-ledger/:accountCode',
        element: <FAVendorLedgerPage />,
      },
      {
        path: 'prepaid-uniform-vendor-ledger/:accountCode',
        element: <PrepaidUniformVendorLedgerPage />,
      },
      {
        path: 'fa-uniform-expense',
        element: <UniformPrepaidExpenseLedger />,
      },
      {
        path: 'uniform-expense-ledger',
        element: <UniformExpenseLedgerPage />,
      },
      {
        path: 'hk-materials-expense-ledger',
        element: <HKMaterialsExpenseLedgerPage />,
      },
      {
        path: 'expense-ledger/:accountCode',
        element: <GenericExpenseLedger />,
      },
      {
        path: 'salary-expense-ledger',
        element: <SalaryWagesLedgerPage />,
      },
      {
        path: 'salary-payable-ledger',
        element: <SalaryPayableLedger />,
      },
      {
        path: 'pf-contribution-ledger',
        element: <PFContributionLedgerPage />,
      },
      {
        path: 'pf-payable-ledger',
        element: <PFPayableLedgerPage />,
      },
      {
        path: 'esic-contribution-ledger',
        element: <ESICContributionLedgerPage />,
      },
      {
        path: 'esic-payable-ledger',
        element: <ESICPayableLedgerPage />,
      },
      {
        path: 'lwf-contribution-ledger',
        element: <LWFContributionLedgerPage />,
      },
      {
        path: 'lwf-payable-ledger',
        element: <LWFPayableLedgerPage />,
      },
      {
        path: 'leave-provision-ledger',
        element: <LeaveProvisionExpenseLedgerPage />,
      },
      {
        path: 'leave-encashment-provision-ledger',
        element: <LeaveEncashmentProvisionLedgerPage />,
      },
      {
        path: 'other-deductions-ledger',
        element: <OtherDeductionsLedgerPage />,
      },
      {
        path: 'employee-pf-payable-ledger',
        element: <EmployeePFPayableLedgerPage />,
      },
      {
        path: 'employee-esic-payable-ledger',
        element: <EmployeeESICPayableLedgerPage />,
      },
      {
        path: 'employee-lwf-payable-ledger',
        element: <EmployeeLWFPayableLedgerPage />,
      },
      {
        path: 'professional-tax-payable-ledger',
        element: <ProfessionalTaxPayableLedgerPage />,
      },
      {
        path: 'bonus-expense-ledger',
        element: <BonusExpenseLedgerPage />,
      },
      // ============== TDS RECEIVABLE LEDGER (A3006001) ==============
      {
        path: 'tds-receivable-ledger',
        element: <TDSReceivableAssetLedgerPage />,
      },
      // ============== BILLING LEDGERS ROUTES (11 Ledgers) ==============
      // Primary Posting Ledgers (4)
      {
        path: 'billing-ledger/hk-charges',
        element: <HKChargesLedgerPage />,
      },
      {
        path: 'billing-ledger/manpower-services',
        element: <ManpowerLedgerPage />,
      },
      {
        path: 'billing-ledger/hk-material',
        element: <HKMaterialLedgerPage />,
      },
      {
        path: 'billing-ledger/machinery-rent',
        element: <MachineryRentLedgerPage />,
      },
      // GST Statutory Ledgers (3)
      {
        path: 'billing-ledger/cgst-payable',
        element: <CGSTLedgerPage />,
      },
      {
        path: 'billing-ledger/sgst-payable',
        element: <SGSTLedgerPage />,
      },
      {
        path: 'billing-ledger/igst-payable',
        element: <IGSTLedgerPage />,
      },
      // TDS Statutory Ledgers (2)
      {
        path: 'billing-ledger/tds-payable-194c',
        element: <TDSPayableLedgerPage />,
      },
      {
        path: 'billing-ledger/tds-receivable-194j',
        element: <TDSReceivableLedgerPage />,
      },
      // Other Statutory Ledgers (2)
      {
        path: 'billing-ledger/service-tax-payable',
        element: <ServiceTaxLedgerPage />,
      },
      {
        path: 'billing-ledger/round-off',
        element: <RoundOffLedgerPage />,
      },
      // =================================================================
    ],
  },
  // Reports View Route
  {
    path: '/reports/pnl-view',
    element: (
      <ProtectedRoute allowedRoles={['account-manager', 'admin', 'vp-operations', 'line-manager', 'biiling-manager']}>
        <PLReportPage />
      </ProtectedRoute>
    ),
  },
])
