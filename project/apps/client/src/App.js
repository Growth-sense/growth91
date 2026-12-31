import React, { Suspense, lazy, useEffect } from "react";
import { BrowserRouter as Router, Switch, Route, Redirect } from "react-router-dom";
import "antd/dist/antd.css";
import "react-image-lightbox/style.css";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

import ReactGA from "react-ga4";
import SEO from "./app/components/SEO";
import RouteChangeTracker from "./app/RouteChangeTracker";
import { TRACKING_ID } from "./app/constants/data";
import "./app/200.css";

// --- Page components (Static Imports) ---

// Home & general pages
import Homenew from "./app/Homenew.jsx";
import { Aboutnew } from "./app/Aboutnew.jsx";
import { SecondarySharesHome } from "./app/SecondarySharesHome.jsx";
import { FamilyDashboard } from "./app/FamilyDashboard.jsx";
import { InformationList } from "./app/InformationList.jsx";
import { LoginInvestor } from "./app/LoginInvestor.jsx";
import { LoginFounder } from "./app/LoginFounder.jsx";
import { MemberShip } from "./app/MemberShip.jsx";
import { FutureUnicornDescription } from "./app/FutureUnicornDescription.jsx";
import { FutureUnicornDescriptiondesgin } from "./app/FutureUnicornDescriptiondesgin.jsx";
import { Thankyou } from "./app/Thankyou.jsx";
import { CheckboxThank } from "./app/CheckboxThank.jsx";
import { FounderTransactionHistory } from "./app/FounderTransactionHistory.jsx";
import { FounderDashboardType } from "./app/FounderDashboardType.jsx";
import { FounderMyListing } from "./app/FounderMyListing.jsx";
import { MyUnicornPlan } from "./app/Unicorn/MyUnicornPlan.jsx";
import { ViewPlan } from "./app/Unicorn/ViewPlan.jsx";
import { FounderDraftList } from "./app/FounderDraftList.jsx";
import { FinishedEditPopup } from "./app/FinishedEditPopup.jsx";
import { RemainingEditPopup } from "./app/RemainingEditPopup.jsx";
import { FounderMyPlan } from "./app/FounderMyPlan.jsx";
import { FutureUnicornFormEdits } from "./app/FutureUnicornFormEdits.jsx";
import { DashboardType } from "./app/DashboardType.jsx";
import { FutureUnicornForm } from "./app/FutureUnicornForm.jsx";
import { FounderEdit } from "./app/FounderEdit.jsx";
import { WaitApproval } from "./app/WaitApproval.jsx";
import { FutureUnicornList } from "./app/FutureUnicornList.jsx";
import { OpportunitiesList } from "./app/OpportunitiesList.jsx";
import { OpportunityDescription } from "./app/OpportunityDescription.jsx";
import { PaymentMethods } from "./app/PaymentMethods.jsx";
import { Contact } from "./app/Contact_us.jsx";
import { Newdeals } from "./app/Newdeals.jsx";
import { Synergy } from "./app/Synergy.jsx";
import { Synergypartner } from "./app/Synergy-partner.jsx";
import { SellerListingForm } from "./app/investor/SellerListing/SellerListingForm.jsx";
import { Preview } from "./app/Unicorn/forms/Preview.jsx";

// Default export pages
import Newunicorninvestor from "./app/Newunicorninvestor.jsx";
import Newunicornfounder from "./app/Newunicornfounder.jsx";
import Content from "./Content/Content";
import Deals from "./app/Deals";
import Refer from "./app/ReferLogin";
import error from "./app/404";
import DealDetails from "./app/DealDetails";
import DealDetailsInstapay from "./app/DealDetailsInstapay";
import DealDetailsAutorobot from "./app/DealDetailsAutorobot";
import Founders from "./app/Founders";
import Investors from "./app/Investors";
import Learn from "./app/Learn";
import Login from "./app/Founder/Login";
import Howitworks from "./app/Howitworks";
import Registration from "./app/Founder/Registration";
import PrivacyPolicy from "./app/PrivacyPolicy";
import TermsConditions from "./app/TermsConditions";
import ClosedDeals from "./app/ClosedDeals";
import inviteReferral from "./app/investor/InviteReferral";
import AccountDetails from "./app/investor/AccountDetails";
import BankDetails from "./app/investor/BankDetails";
import MembershipPlan from "./app/investor/register/MembershipPlan";
import FounderDashboard from "./app/Founder/FounderDashboard";
import FounderAnalytics from "./app/Founder/FounderAnalytics";
import ReferLogin from "./app/ReferLogin";
import InvestorKYCScreen from "./app/investor/KYCScreen";
import Investordashbord from "./app/investor/Dashboard";
import InvestorPortfolio from "./app/investor/Portfolio";
import Referral from "./app/investor/Referral";
import Blog from "./app/Blog";
import BlogDetails from "./app/BlogDetails";
import Register from "./app/Register";
import Payment from "./app/Payment";
import MyBuyerInterests from "./app/MyBuyerInterests.jsx";
import InvestorStep2 from "./app/investor/register/Step2";

// Admin pages
import Documents from "./app/investor/Documents";
import FounderDocuments from "./app/Founder/FounderDocuments";
import BasicDetails from "./app/Founder/forms/BasicDetails";
import FounderNewRegister from "./app/Founder/FormFounder";
import Startup from "./app/Founder/startup/Startup";
import BlogCategory from "./app/BlogCategory";
import BlogSearch from "./app/BlogSearch";
import FounderFormStatus from "./app/Founder/FounderFormStatus";
import Authenticate from "./app/startup/Login";
import Form from "./app/startup/Form";
import Nonresidentform from "./app/investor/Nonresidentform";
import Success from "./app/Success";
import Registersuccess from "./app/components/Alerts/register/Success";
import Registererror from "./app/components/Alerts/register/Error";
import Kycinstructions from "./app/investor/Kycinstructions";
import investmenterror from "./app/components/Alerts/investment/Error";
import investmentsuccess from "./app/components/Alerts/investment/Success";
import documenterror from "./app/components/Alerts/document/Error";
import documentsuccess from "./app/components/Alerts/document/Success";
import renewsuccess from "./app/components/Alerts/renew/Success";
import renewerror from "./app/components/Alerts/renew/Error";

// Deal pages
import Test from "./app/components/Alerts/investment/Test";
import Step1 from "./app/investor/register/Step1";
import FounderRegistration from "./app/Founder/FounderRegistration";
import covertfoundertoinvestor from "./app/Founder/NationalityDetails";
import fdashboard from "./app/Founder/investorside/Dashboard";
import fanalytics from "./app/Founder/investorside/Analytics";
import fportfolio from "./app/Founder/investorside/Portfolio";
import freferral from "./app/Founder/investorside/Referral";
import ftransactions from "./app/Founder/investorside/Transactions";
import covertinvestortofounder from "./app/investor/NationalityDetails";
import founderkycinst from "./app/Founder/kyc_screens/Instructions";
import founderkycscreen from "./app/Founder/kyc_screens/VerifyKyc";
import founderkycNonRes from "./app/Founder/kyc_screens/Nonresident";
import ProtectDeals from "./app/ProtectDeals";
import ProtectUnicorn from "./app/ProtectUnicorn.js";
import UnderMaintenance from "./app/UnderMaintenance";
import Createfamily from "./app/investor/Create-Family.jsx";
import Viewfamilylist from "./app/investor/View-family-list.jsx";
import familyinvite from "./app/investor/family-invite.jsx";
import UnicornEnquiryFutureUnicorn from "./app/Founder/UnicornEnquiryFutureunicorn.js";

import CombinedRegistration from "./app/investor/register/CombinedRegistration.js";
// relocated lazy route roots (apexcharts/xlsx/firebase carriers)
const FounderInterest = lazy(() => import("./app/FounderInterest.jsx").then(m => ({default: m.FounderInterest})));
const Signup = lazy(() => import("./app/Signup"));
const FounderInvestors = lazy(() => import("./app/Founder/FounderInvestors"));
const InvestorAnalytics = lazy(() => import("./app/investor/Analytics"));
const Payments = lazy(() => import("./app/investor/Payments"));
const Commitment = lazy(() => import("./app/investor/Commitment"));
const founderDeals = lazy(() => import("./app/Founder/Deals"));
const InvestorFutureunicorn = lazy(() => import("./app/investor/InvestorFutureunicorn.jsx"));

// --- code-split route groups (admin/*, deal-pages/*) ---
const NewHome = lazy(() => import("./app/admin/NewHome.js"));
const NewHome2 = lazy(() => import("./app/admin/NewHome2.js"));
const NewHome3 = lazy(() => import("./app/admin/NewHome3.js"));
const Paiddocuments = lazy(() => import("./app/admin/components/modal/Paiddocuments"));
const adminlogin = lazy(() => import("./app/admin/Login"));
const admindashboard = lazy(() => import("./app/admin/Dashboard"));
const adminblog = lazy(() => import("./app/admin/Blog"));
const admindeals = lazy(() => import("./app/admin/Deals"));
const opendeals = lazy(() => import("./app/admin/OpenDeals"));
const analyticinterest = lazy(() => import("./app/admin/AnalyticInterest"));
const adminfounders = lazy(() => import("./app/admin/Founders"));
const admininvestors = lazy(() => import("./app/admin/Investors"));
const admininvestments = lazy(() => import("./app/admin/Investments"));
const adminstartups = lazy(() => import("./app/admin/Startups"));
const adminpayments = lazy(() => import("./app/admin/Payments"));
const InstitutionalReferral = lazy(() => import("./app/admin/InstitutionalReferral"));
const InstitutionalReferralView = lazy(() => import("./app/admin/InstitutionalReferralView"));
const GuestAnalytics = lazy(() => import("./app/admin/GuestAnalytics"));
const RetailReferral = lazy(() => import("./app/admin/RetailReferral"));
const admindealsettings = lazy(() => import("./app/admin/Settings"));
const FounderformdetailsPdf = lazy(() => import("./app/admin/FounderformdetailsPdf"));
const Founderformdetails = lazy(() => import("./app/admin/Founderformdetails"));
const AdminAssessmentData = lazy(() => import("./app/admin/AdminAssessmentData"));
const PremiumMembers = lazy(() => import("./app/admin/PremiumMembers"));
const AdminFormStatus = lazy(() => import("./app/admin/AdminFormStatus"));
const Instapay = lazy(() => import("./app/deal-pages/Instapay"));
const Autorobot = lazy(() => import("./app/deal-pages/Autorobot"));
const Fashiondeal = lazy(() => import("./app/deal-pages/Fashiondeal"));
const InvidataPublic = lazy(() => import("./app/deal-pages/InvidataPublic"));
const TransBankPrivate = lazy(() => import("./app/deal-pages/TransBankPrivate"));
const TransBankPublic = lazy(() => import("./app/deal-pages/TransBankPublic"));
const OfflinePayments = lazy(() => import("./app/admin/OfflinePayment"));
const InvidataPrivate = lazy(() => import("./app/deal-pages/InvidataPrivate"));
const AdminBlogCategory = lazy(() => import("./app/admin/AdminBlogCategory"));
const TemplatePublic = lazy(() => import("./app/deal-pages/Template"));
const ISkillBoxPublic2 = lazy(() => import("./app/deal-pages/ISkillboxPublic2"));
const Targetpeak = lazy(() => import("./app/deal-pages/Targetpeak"));
const TransBnkCCPS = lazy(() => import("./app/deal-pages/TransBnkCCPS"));
const TransBnkCCD = lazy(() => import("./app/deal-pages/TransBnkCCD"));
const Footrax = lazy(() => import("./app/deal-pages/Footrax"));
const Yolo = lazy(() => import("./app/deal-pages/Yolo"));
const EventBeep = lazy(() => import("./app/deal-pages/EventBeep"));
const Homversity = lazy(() => import("./app/deal-pages/Homversity"));
const Tulua = lazy(() => import("./app/deal-pages/Tulua.jsx"));
const HumSafer = lazy(() => import("./app/deal-pages/HumSafer"));
const IndianStartupNews = lazy(() => import("./app/deal-pages/IndianStartupNews"));
const IndusUno = lazy(() => import("./app/deal-pages/IndusUno"));
const AtreyaTranche1 = lazy(() => import("./app/deal-pages/AtreyaTranche1"));
const AtreyaTranche2 = lazy(() => import("./app/deal-pages/AtreyaTranche2"));
const DcodeCare = lazy(() => import("./app/deal-pages/DcodeCare"));
const BizPay = lazy(() => import("./app/deal-pages/BizPay"));
const BizPayTranche2 = lazy(() => import("./app/deal-pages/BizpayTranche2"));
const Bulkpe = lazy(() => import("./app/deal-pages/Bulkpe"));
const Invidata = lazy(() => import("./app/deal-pages/Invidata"));
const TestDeal1 = lazy(() => import("./app/deal-pages/TestDeal1"));
const TestDeal2 = lazy(() => import("./app/deal-pages/TestDeal2"));
const PendingOfflinePayments = lazy(() => import("./app/admin/PendingOfflinePayments"));
const AdminDocuments = lazy(() => import("./app/admin/AdminDocuments"));
const Newboo = lazy(() => import("./app/deal-pages/Newboo"));
const ORAI = lazy(() => import("./app/deal-pages/ORAI.jsx"));
const LiaPlus = lazy(() => import("./app/deal-pages/LiaPlus.jsx"));
const EleFant = lazy(() => import("./app/deal-pages/EleFant.jsx"));
const EcoRatings = lazy(() => import("./app/deal-pages/EcoRatings.jsx"));
const Stroom = lazy(() => import("./app/deal-pages/Stroom.jsx"));
const Nymbleup = lazy(() => import("./app/deal-pages/Nymbleup.jsx"));
const IndusUnoTranche2 = lazy(() => import("./app/deal-pages/IndusUnoTranche2"));
const FamilyAdmin = lazy(() => import("./app/admin/FamilyAdmin.jsx"));
const UnicornAdmin = lazy(() => import("./app/admin/UnicornAdmin.jsx"));
const familyRemoveRequest = lazy(() => import("./app/admin/familyRemoveRequest.jsx"));
const Familymanage = lazy(() => import("./app/admin/Familymanage.jsx"));
const FutureUnicorn = lazy(() => import("./app/admin/FutureUnicorn.jsx"));
const FUnicornStartup = lazy(() => import("./app/admin/FUnicornStartup.js"));
const FUnicornInvestors = lazy(() => import("./app/admin/FUnicornInvestors.js"));
const FUnicornFounders = lazy(() => import("./app/admin/FUnicornFounders.js"));
const TableComponent = lazy(() => import("./app/admin/pdfview/TableComponent.js"));
const Mindler = lazy(() => import("./app/deal-pages/Mindler.jsx"));
const CUR8 = lazy(() => import("./app/deal-pages/CUR8.jsx"));
const Edept = lazy(() => import("./app/deal-pages/Edept.jsx"));
const VsnapU = lazy(() => import("./app/deal-pages/vsnapU.jsx"));
const uknowva = lazy(() => import("./app/deal-pages/uknowva.jsx"));
const Innoserv = lazy(() => import("./app/deal-pages/Innoserv.jsx"));
const Petmojo = lazy(() => import("./app/deal-pages/Petmojo(Pre Series A).jsx"));
const LVLAlpha = lazy(() => import("./app/deal-pages/LVLAlpha.jsx"));
const EleFant2 = lazy(() => import("./app/deal-pages/EleFant2.jsx"));
const Mannlich = lazy(() => import("./app/deal-pages/Mannlich.jsx"));
const Retnerai = lazy(() => import("./app/deal-pages/Retnerai.jsx"));
const Rezlytix = lazy(() => import("./app/deal-pages/Rezlytix.jsx"));
const Freshleaf = lazy(() => import("./app/deal-pages/Freshleaf.jsx"));
const Zwilling = lazy(() => import("./app/deal-pages/Zwilling.jsx"));
const Scrapify = lazy(() => import("./app/deal-pages/Scrapify.jsx"));
const SalesAgentsAI = lazy(() => import("./app/deal-pages/SalesAgentsAI.jsx"));
const CareerCompany = lazy(() => import("./app/deal-pages/CareerCompany.jsx"));
const Garudaaerospace = lazy(() => import("./app/deal-pages/Garudaaerospace.jsx"));
const UnicornAdminAll = lazy(() => import("./app/admin/UnicornAdminAll.jsx"));
const UnicornAdminPayment = lazy(() => import("./app/admin/UnicornAdminPayment.jsx"));
const ExtraMile = lazy(() => import("./app/deal-pages/ExtraMile.jsx"));
const Goodmelts = lazy(() => import("./app/deal-pages/Goodmelts.jsx"));
const Stroom2 = lazy(() => import("./app/deal-pages/Stroom2.jsx"));
const Tulua2 = lazy(() => import("./app/deal-pages/Tulua2.jsx"));
const RolesPermissions = lazy(() => import("./app/admin/RolesPermissions"));
const UserRoleAssign = lazy(() => import("./app/admin/UserRoleAssign"));
const ProtectedAdminRoute = lazy(() => import("./app/admin/common/ProtectedAdminRoute"));
const TargetPeak2 = lazy(() => import("./app/deal-pages/TargetPeak2.jsx"));
const AdminSellerListings = lazy(() => import("./app/admin/SellerListings/AdminSellerListings.jsx"));
const AdminOpportunities = lazy(() => import("./app/admin/Opportunities/AdminOpportunities.jsx"));
const AdminBuyerInterests = lazy(() => import("./app/admin/Opportunities/AdminBuyerInterests.jsx"));
const AdminStartupRequests = lazy(() => import("./app/admin/Opportunities/AdminStartupRequests.jsx"));
const Goodmelts2 = lazy(() => import("./app/deal-pages/Goodmelts2.jsx"));
const Uprear = lazy(() => import("./app/deal-pages/Uprear.jsx"));
const Legxi = lazy(() => import("./app/deal-pages/Legxi.jsx"));
const Kiwi = lazy(() => import("./app/deal-pages/Kiwi.jsx"));



// adding After React.lazy 
// Preloader fallback component for Suspense
const PageLoader = () => (
  <div id="loading" style={{ display: "block" }}>
    <div id="loading-center">
      <div className="preloader"></div>
    </div>
  </div>
);

ReactGA.initialize(TRACKING_ID);

function App() {

  useEffect(() => {
    ReactGA.send({
      hitType: "pageview",
      page: window.location.pathname + window.location.search,
    });
    if(localStorage.getItem("admin_user")||localStorage.getItem("admin_user")){
      localStorage.removeItem('admin_user');
      localStorage.removeItem('id');
    }
  }, []);


  return (
    <div className="App">
      <Router>
        <SEO />
        <RouteChangeTracker />
        <Suspense fallback={<PageLoader />}>
        <Switch>
          <Route exact path="/the EleFant">
            <Redirect to="/theEleFant" />
          </Route>

          <Route path="/" exact component={Homenew} />
          <Route path="/NewHome" exact component={NewHome} />
          <Route path="/NewHome2" exact component={NewHome2} />
          <Route path="/NewHome3" exact component={NewHome3} />
          <Route path="/unicornfounder" exact component={Newunicornfounder} />
          <Route path="/unicorninvestor" exact component={Newunicorninvestor} />

          <Route path="/about" exact component={Aboutnew} />
          <Route path="/secondary-shares" exact component={SecondarySharesHome} />
          <Route path="/synergy-partner" exact component={Synergy} />
          <Route path="/synergy-form" exact component={Synergypartner} />

          <Route path="/LoginInvestor" exact component={LoginInvestor} />
          <Route path="/LoginFounder" exact component={LoginFounder} />
          <Route path="/MemberShip" exact component={MemberShip} />
          <Route path="/DashboardType" exact component={DashboardType} />
          <Route path="/FounderEdit" exact component={FounderEdit} />
          <Route path="/PaymentMethods" exact component={PaymentMethods} />
          <Route path="/Thankyou" exact component={Thankyou} />
          <Route path="/FounderTransactionHistory" exact component={FounderTransactionHistory} />
          <Route path="/FounderDashboardType" exact component={FounderDashboardType} />
          <Route path="/FounderMyListing" exact component={FounderMyListing} />
          <Route path="/MyUnicornPlan" exact component={MyUnicornPlan} />
          <Route path="/my-buyer-interests" exact component={MyBuyerInterests} />
          <Route path="/ViewUnicornPlan/:planName?" exact component={ViewPlan} />
          <Route path="/FounderMyPlan" exact component={FounderMyPlan} />
          <Route path="/FounderInterest" exact component={FounderInterest} />
          <Route path="/FounderDraftList" exact component={FounderDraftList} />
          <Route path="/FinishedEditPopup" exact component={FinishedEditPopup} />
          <Route path="/RemainingEditPopup" exact component={RemainingEditPopup} />
          <Route path="/WaitApproval" exact component={WaitApproval} />
          <Route path="/CheckboxThank" exact component={CheckboxThank} />
           <Route path="/investor-agreement" exact component={InvestorStep2} />

          <Route path="/FamilyDashboard" exact component={FamilyDashboard} />
          <Route path="/Preview" exact component={Preview} />
          <Route path="/FutureUnicornList" exact component={FutureUnicornList} />
          <Route path="/secondary-opportunities" exact component={OpportunitiesList} />
          <Route path="/secondary-opportunities/:id" component={OpportunityDescription} />
          <Route path="/FutureUnicornForm" exact component={FutureUnicornForm}>
            <ProtectUnicorn Component2={FutureUnicornForm} Conditon={true} />
          </Route>
          <Route path="/InformationList" exact>
            <ProtectUnicorn Component2={InformationList} Conditon={true} />
          </Route>
          <Route path="/FutureUnicornDescriptiondesgin" exact component={FutureUnicornDescriptiondesgin} />
          <Route path="/UnderMaintenance" exact component={UnderMaintenance} />
          <Route path="/StartInvestment" exact component={Content} />
          <Route path="/deals" exact>
            <ProtectDeals Component2={Newdeals} Conditon={true} />
          </Route>
          <Route path="/Refer" exact component={Refer} />
          <Route path="/Referral" exact component={Referral} />
          <Route path="/invite" exact component={inviteReferral} />
          <Route path="/closeddeals" exact component={ClosedDeals} />
          <Route path="/DealDetails" component={DealDetails} />
          <Route path="/DealDetailsInstapay" component={DealDetailsInstapay} />
          <Route path="/DealDetailsAutorobot" component={DealDetailsAutorobot} />
          <Route path="/Founders" exact component={Founders} />
          <Route path="/Investors" exact component={Investors} />
          <Route path="/Learn" exact component={Learn} />
          <Route path="/Contact-us" exact component={Contact} />
          <Route path="/Login" exact component={Login} />
          <Route path="/founder-login" exact component={Login} />
          <Route path="/Register" exact component={Register} />
          <Route path="/Signup" exact component={CombinedRegistration} />
          <Route path="/resources" exact component={Howitworks} />
          <Redirect from="/How-it-works" to="/resources" />
          <Redirect from="/How-it-works/" to="/resources" />
          <Redirect from="/how-it-works" to="/resources" />
          <Redirect from="/how-it-works/" to="/resources" />
          <Route path="/TermsConditions" exact component={TermsConditions} />
          <Route path="/PrivacyPolicy" exact component={PrivacyPolicy} />
          <Route path="/membership-plan" exact component={MembershipPlan} />

          <Route path="/bank-details" exact component={AccountDetails} />
          <Route path="/blog-category" exact component={BlogCategory} />
          <Route path="/search" exact component={BlogSearch} />

          <Route path="/founder-dashboard" exact component={FounderDashboard} />
          <Route path="/founder-investors" exact component={FounderInvestors} />
          <Route path="/founder-analytics" exact component={FounderAnalytics} />
          <Route path="/Investor-founder-registration" exact component={CombinedRegistration} />
          <Route path="/investor-dashboard" exact={true} component={Investordashbord} />
          <Route path="/investor-seller-listing-form" exact={true} component={SellerListingForm} />
          <Route path="/investor-kyc" exact>
            <ProtectDeals Component2={InvestorKYCScreen} Conditon={true} />
          </Route>
          <Route path="/investor-registration" exact component={CombinedRegistration} />
          <Route path="/investor-portfolio" exact component={InvestorPortfolio} />
          <Route path="/investor-analytics" exact component={InvestorAnalytics} />
          <Route path="/investor-transactions" exact component={Payments} />
          <Route path="/investor-commitment" exact component={Commitment} />
          <Route path="/investor-documents" exact component={Documents} />
          <Route path="/founderdash-documents" exact component={FounderDocuments} />

          <Route path="/details" component={BlogDetails} />
          <Route path="/pay" component={Payment} />

          <Route path="/admin" exact component={adminlogin} />
          <Route path="/admin-dashboard" exact component={admindashboard} />
          <Route path="/admin-blog" exact component={adminblog} />
          <ProtectedAdminRoute exact path="/admin-deals" component={admindeals} requiredModule="deals_completed" requiredAction="view" />
          <ProtectedAdminRoute exact path="/open-deals" component={opendeals} requiredModule="deals" requiredAction="view_open" />
          <ProtectedAdminRoute path="/analytic-interest" exact component={analyticinterest} requiredModule="dropoff" requiredAction="view" />
          <ProtectedAdminRoute exact path="/guest-analytics" component={GuestAnalytics} requiredModule="guest_analytics" requiredAction="view" />
          <Route path="/admin/roles-permissions" component={RolesPermissions} />
          <Route exact path="/admin/user-roles" component={UserRoleAssign} />
          <ProtectedAdminRoute exact path="/admin-founders" component={adminfounders} requiredModule="founders" requiredAction="view" />
          <ProtectedAdminRoute exact path="/admin-investors" component={admininvestors} requiredModule="investors" requiredAction="view" />
          <ProtectedAdminRoute exact path="/admin-startups" component={adminstartups} requiredModule="startups" requiredAction="view" />
          <ProtectedAdminRoute exact path="/admin-family" component={FamilyAdmin} requiredModule="groups" requiredAction="view" />
          <ProtectedAdminRoute exact path="/admin-unicorn" component={UnicornAdmin} requiredModule="unicorns_published" requiredAction="view" />
          <ProtectedAdminRoute exact path="/admin-seller-listings" component={AdminSellerListings} requiredModule="seller_listings" requiredAction="view" />
          <ProtectedAdminRoute exact path="/admin-opportunities" component={AdminOpportunities} requiredModule="opportunities" requiredAction="view" />
          <ProtectedAdminRoute exact path="/admin-buyer-interests" component={AdminBuyerInterests} requiredModule="opportunities" requiredAction="view" />
          <ProtectedAdminRoute exact path="/admin-startup-requests" component={AdminStartupRequests} requiredModule="opportunities" requiredAction="view" />
          <ProtectedAdminRoute exact path="/admin-all-unicorn" component={UnicornAdminAll} requiredModule="unicorns_all" requiredAction="view" />
          <ProtectedAdminRoute exact path="/admin-unicorn-payments" component={UnicornAdminPayment} requiredModule="unicorns_payments" requiredAction="view" />
          <ProtectedAdminRoute exact path="/family-Remove-Request" component={familyRemoveRequest} requiredModule="group_remove_requests" requiredAction="view" />
          <Route path="/admin-family-manage" exact component={Familymanage} />
          <Route path="/future-unicorn-startups" exact component={FUnicornStartup} />
          <Route path="/FutureUnicorn" exact component={FutureUnicorn} />
          <Route path="/FutureUnicorn/:urlName" component={FutureUnicornDescription} />
          <Route path="/future-unicorn-investors" exact component={FUnicornInvestors} />
          <Route path="/future-unicorn-founders" exact component={FUnicornFounders} />

          <ProtectedAdminRoute exact path="/admin-investments" component={admininvestments} requiredModule="investments" requiredAction="view" />
          <ProtectedAdminRoute path="/admin-payments" exact component={adminpayments} requiredModule="payments_online" requiredAction="view" />
          <ProtectedAdminRoute path="/admin-institutional-referral" exact component={InstitutionalReferral} requiredModule="institutional_referral" requiredAction="view" />
          <ProtectedAdminRoute path="/online-document-payments" exact component={Paiddocuments} requiredModule="payments_documents" requiredAction="view" />
          <Route path="/admin-referral-view" exact component={InstitutionalReferralView} />
          <ProtectedAdminRoute path="/admin-retail-referral" exact component={RetailReferral} requiredModule="retail_referral" requiredAction="view" />
          <ProtectedAdminRoute path="/admin-settings" exact component={admindealsettings} requiredModule="settings" requiredAction="view" />
          <Route path="/test" exact component={Test} />
          <Route path="/success" exact component={Success} />
          <Route path="/basic-details" exact component={BasicDetails} />

          <Route path="/startup-form" exact component={FounderNewRegister} />
          <Route path="/assessment-form" exact component={Startup} />
          <ProtectedAdminRoute path="/founder-documents" exact component={Founderformdetails} requiredModule="founder_documents" requiredAction="view" />
          <ProtectedAdminRoute path="/admin-assessment-data" exact component={AdminAssessmentData} requiredModule="founder_documents" requiredAction="view" />
          <Route path="/admin-founder-dashboard" exact component={TableComponent} />
          <ProtectedAdminRoute path="/documents" exact component={AdminDocuments} requiredModule="documents" requiredAction="view" />
          <Route path="/founder-documentsPdf" exact component={FounderformdetailsPdf} />
          <ProtectedAdminRoute exact path="/premium-members" component={PremiumMembers} requiredModule="premium_members" requiredAction="view" />
          <Route path="/register-success" exact component={Registersuccess} />
          <Route path="/register-error" exact component={Registererror} />
          <Route path="/founder-survey-result" exact component={FounderFormStatus} />
          <Route path="/admin-survey-result" exact component={AdminFormStatus} />
          <Route path="/authenticate" exact component={Authenticate} />
          <Route path="/information-form" exact component={Form} />
          <Route path="/kyc-instructions" exact component={Kycinstructions} />
          <Route path="/transaction-success" exact component={investmentsuccess} />
          <Route path="/transaction-error" exact component={investmenterror} />

          <Route path="/Instapay" exact component={Instapay} />
          <Route path="/Autorobot" exact component={Autorobot} />
          <Route path="/invidata-public" exact component={InvidataPublic} />
          <Route path="/referral-login" exact component={ReferLogin} />
          <Route path="/document-error" exact component={documenterror} />
          <Route path="/document-success" exact component={documentsuccess} />
          <Route path="/fashiondeal" exact component={Fashiondeal} />
          <ProtectedAdminRoute path="/admin-payments-offline" exact component={OfflinePayments} requiredModule="payments_offline" requiredAction="view" />
          <ProtectedAdminRoute path="/pending-offline-payments" exact component={PendingOfflinePayments} requiredModule="payments_offline_pending" requiredAction="view" />
          <Route path="/founder-as-investor" exact component={covertfoundertoinvestor} />
          <Route path="/founder-as-investor-dashboard" exact component={fdashboard} />
          <Route path="/founder-as-investor-analytics" exact component={fanalytics} />
          <Route path="/founder-as-investor-portfolio" exact component={fportfolio} />
          <Route path="/founder-as-investor-referral" exact component={freferral} />
          <Route path="/founder-as-investor-transactions" exact component={ftransactions} />
          <Route path="/investor-as-founder" exact component={covertinvestortofounder} />
          <Route path="/investor-as-founder-dashboard" exact component={FounderDashboard} />
          <Route path="/investor-as-founder-investors" exact component={FounderInvestors} />
          <Route path="/investor-as-founder-analytics" exact component={FounderAnalytics} />
          <Route path="/investor-as-founder-startup-form" exact component={FounderNewRegister} />
          <Route path="/investor-as-founder-assessment-form" exact component={Startup} />
          <Route path="/investor-as-founder-founder-deals" exact component={founderDeals} />

          <Route path="/invidata-private" exact component={InvidataPrivate} />
          <Route path="/renew-success" exact component={renewsuccess} />
          <Route path="/renew-error" exact component={renewerror} />
          <Route path="/admin-blog-category" exact component={AdminBlogCategory} />

          <Route path="/iSkillBox" exact>
            <ProtectDeals Component={ISkillBoxPublic2} />
          </Route>
          <Route path="/Targetpeak-0" exact>
            <ProtectDeals Component={Targetpeak} />
          </Route>
          <Route path="/Yolo" exact>
            <ProtectDeals Component={Yolo} />
          </Route>
          <Route path="/EventBeep" exact>
            <ProtectDeals Component={EventBeep} />
          </Route>
          <Route path="/Homversity" exact>
            <ProtectDeals Component={Homversity} />
          </Route>
          <Route path="/Tulua" exact>
            <ProtectDeals Component={Tulua2} />
          </Route>
          <Route path="/TargetPeak" exact>
            <ProtectDeals Component={TargetPeak2} />
          </Route>
          <Route path="/TuluaRound1" exact>
            <ProtectDeals Component={Tulua} />
          </Route>
          <Route path="/HumSafer" exact>
            <ProtectDeals Component={HumSafer} />
          </Route>
          <Route path="/IndianStartupNews" exact>
            <ProtectDeals Component={IndianStartupNews} />
          </Route>
          <Route path="/IndusUno" exact>
            <ProtectDeals Component={IndusUno} />
          </Route>
          <Route path="/IndusUnoTranche2" exact>
            <ProtectDeals Component={IndusUnoTranche2} />
          </Route>
          <Route path="/AtreyaTranche1" exact>
            <ProtectDeals Component={AtreyaTranche1} />
          </Route>
          <Route path="/AtreyaTranche2" exact>
            <ProtectDeals Component={AtreyaTranche2} />
          </Route>
          <Route path="/DcodeCare" exact>
            <ProtectDeals Component={DcodeCare} />
          </Route>
          <Route path="/BizPay" exact>
            <ProtectDeals Component={BizPay} />
          </Route>
          <Route path="/BizPayTranche2" exact>
            <ProtectDeals Component={BizPayTranche2} />
          </Route>
          <Route path="/Bulkpe" exact>
            <ProtectDeals Component={Bulkpe} />
          </Route>
          <Route path="/Invidata" exact>
            <ProtectDeals Component={Invidata} />
          </Route>
          <Route path="/Newboo" exact>
            <ProtectDeals Component={Newboo} />
          </Route>
          <Route path="/ORAI" exact>
            <ProtectDeals Component={ORAI} />
          </Route>
          <Route path="/LiaPlus" exact>
            <ProtectDeals Component={LiaPlus} />
          </Route>
          <Route path="/elefant" exact>
            <ProtectDeals Component={EleFant} />
          </Route>
          <Route path="/theEleFant" exact>
            <ProtectDeals Component={EleFant2} />
          </Route>
          <Route path="/Mannlich" exact>
            <ProtectDeals Component={Mannlich} />
          </Route>
          <Route path="/Retner-ai" exact>
            <ProtectDeals Component={Retnerai} />
          </Route>
          <Route path="/Rezlytix" exact>
            <ProtectDeals Component={Rezlytix} />
          </Route>
          <Route path="/Freshleaf" exact>
            <ProtectDeals Component={Freshleaf} />
          </Route>
          <Route path="/Zwilling" exact>
            <ProtectDeals Component={Zwilling} />
          </Route>
          <Route path="/Scrapify" exact>
            <ProtectDeals Component={Scrapify} />
          </Route>
          <Route path="/SalesAgents-AI" exact>
            <ProtectDeals Component={SalesAgentsAI} />
          </Route>
          <Route path="/extramile" exact>
            <ProtectDeals Component={ExtraMile} />
          </Route>
          <Route path="/goodmelts" exact>
            <ProtectDeals Component={Goodmelts} />
          </Route>
          <Route path="/goodmelts2" exact>
            <ProtectDeals Component={Goodmelts2} />
          </Route>
          <Route path="/uprear" exact>
            <ProtectDeals Component={Uprear} />
          </Route>
          <Route path="/legxi" exact>
            <ProtectDeals Component={Legxi} />
          </Route>
          <Route path="/kiwi" exact>
            <ProtectDeals Component={Kiwi} />
          </Route>
          <Route path="/garudaaerospace" exact>
            <ProtectDeals Component={Garudaaerospace} />
          </Route>
          <Route path="/theCareerCompany" exact>
            <ProtectDeals Component={CareerCompany} />
          </Route>
          <Route path="/EcoRatings">
            <ProtectDeals Component={EcoRatings} />
          </Route>
          <Route path="/StroomRound1">
            <ProtectDeals Component={Stroom} />
          </Route>
          <Route path="/Stroom">
            <ProtectDeals Component={Stroom2} />
          </Route>
          <Route path="/Liaplus">
            <ProtectDeals Component={LiaPlus} />
          </Route>
          <Route path="/Mindler">
            <ProtectDeals Component={Mindler} />
          </Route>
          <Route path="/CUR8">
            <ProtectDeals Component={CUR8} />
          </Route>
          <Route path="/Nymbleup">
            <ProtectDeals Component={Nymbleup} />
          </Route>
          <Route path="/Edept">
            <ProtectDeals Component={Edept} />
          </Route>
          <Route path="/VsnapU">
            <ProtectDeals Component={VsnapU} />
          </Route>
          <Route path="/uknowva">
            <ProtectDeals Component={uknowva} />
          </Route>
          <Route path="/Petmojo">
            <ProtectDeals Component={Petmojo} />
          </Route>
          <Route path="/Innoserv">
            <ProtectDeals Component={Innoserv} />
          </Route>
          <Route path="/LVLAlpha">
            <ProtectDeals Component={LVLAlpha} />
          </Route>
          <Route path="/TestDeal2" exact>
            <ProtectDeals Component={TestDeal2} />
          </Route>
          <Route path="/Footrax" exact>
            <ProtectDeals Component={Footrax} />
          </Route>
          <Route path="/TransbnkCCD-Public" exact>
            <ProtectDeals Component={TransBankPublic} />
          </Route>
          <Route path="/TransBnkCCD" exact>
            <ProtectDeals Component={TransBnkCCD} />
          </Route>
          <Route path="/TransBnkCCPS" exact>
            <ProtectDeals Component={TransBnkCCPS} />
          </Route>

          <Route path="/Template" exact component={TemplatePublic} />
          <Route path="/founder-deals" exact component={founderDeals} />
          <Route path="/non-resident-form" exact component={Nonresidentform} />
          <Route path="/founder-non-resident-form" exact component={founderkycNonRes} />
          <Route path="/founder-kyc-instructions" exact component={founderkycinst} />
          <Route path="/founder-verify-kyc" exact component={founderkycscreen} />
          <Route path="/Group-Investments" exact component={Createfamily} />
          <Route path="/View-Group-list" exact component={Viewfamilylist} />
          <Route path="/Group-Invite" component={familyinvite} />
          <Route path="/My-Future-unicorn" exact component={InvestorFutureunicorn} />
          <Route path="/UnicornEnquiryList" exact component={UnicornEnquiryFutureUnicorn} />

          <Route path="*" exact component={error} />
        </Switch>
        </Suspense>
      </Router>
    </div>
  );
}

export default App;
