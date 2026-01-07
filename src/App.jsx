import { Route, Routes, useNavigate } from "react-router";
import "./css/Sidebar.css";
import "./css/App.css";
import "react-datepicker/dist/react-datepicker.css";
import Login from "./pages/login/Login";
import DefaultLayout from "./componet/Default-Layout/DefaultLayout";
import Dashboard from "./pages/dashboard/Dashboard";
import RegisterUser from "./pages/registeruser/RegisterUser";
import RegisterUserDetails from "./pages/registeruser/RegisterUserDetails";
import Blog from "./pages/blog/Blog";
import AddBlog from "./pages/blog/AddBlog";
import BlogDetails from "./pages/blog/BlogDetails";
import BlogEdit from "./pages/blog/BlogEdit";
import FAQ from "./pages/FAQ/FAQ";
import AddFAQ from "./pages/FAQ/AddFAQ";
import FAQDetails from "./pages/FAQ/FAQDetails";
import FAQEdit from "./pages/FAQ/FAQEdit";
import Help from "./pages/helpandsupport/Help";
import HelpDetails from "./pages/helpandsupport/HelpDetails";
import Policy from "./pages/policy/Policy";
import AddPolicy from "./pages/policy/AddPolicy";
import PolicyDetails from "./pages/policy/PolicyDetails";
import PolicyEdit from "./pages/policy/PolicyEdit";
import Category from "./pages/category/Category";
import CategoryDetails from "./pages/category/CategoryDetails";
import SubCategory from "./pages/subcategory/SubCategory";
import AddSubCategory from "./pages/subcategory/AddSubCategory";
import SubCategoryDetails from "./pages/subcategory/SubCategoryDetails";
import SubCategoryEdit from "./pages/subcategory/SubCategoryEdit";
import Products from "./pages/products/Products";
import AddProducts from "./pages/products/AddProducts";
import ProductsEdit from "./pages/products/ProductsEdit";
import Slider from "./pages/slider/Slider";
import AddSlider from "./pages/slider/AddSlider";
import Metals from "./pages/metals/Metals";
import AddMetals from "./pages/metals/AddMetals";
import MetalsDetails from "./pages/metals/MetalsDetails";
import MetalEdit from "./pages/metals/MetalEdit";
import StoneShape from "./pages/stoneshape/StoneShape";
import AddStoneShape from "./pages/stoneshape/AddStoneShape";
import StoneShapeDetails from "./pages/stoneshape/StoneShapeDetails";
import StoneShapeEdit from "./pages/stoneshape/StoneShapeEdit";
import GoldPurity from "./pages/goldpurity/GoldPurity";
import AddGoldPurity from "./pages/goldpurity/AddGoldPurity";
import GoldPurityDetails from "./pages/goldpurity/GoldPurityDetails";
import GoldPurityEdit from "./pages/goldpurity/GoldPurityEdit";
import ProductsDetails from "./pages/products/ProductsDetails";
import UserTotalOrder from "./pages/registeruser/UserTotalOrder";
import Order from "./pages/order/Order";
import TotalItems from "./pages/order/TotalItems";
import OrderDetails from "./pages/order/OrderDetails";
import Offerbar from "./pages/offerbar/Offerbar";
import AddOfferbar from "./pages/offerbar/AddOfferbar";
import OfferbarDetails from "./pages/offerbar/OfferbarDetails";
import OfferbarEdit from "./pages/offerbar/OfferbarEdit";
import ComplaintQuery from "./pages/complaintquery/ComplaintQuery";
import ComplaintQueryDetails from "./pages/complaintquery/ComplaintQueryDetails";
import Media from "./pages/media/Media";
import AddMedia from "./pages/media/AddMedia";
import MediaDetails from "./pages/media/MediaDetails";
import MediaEdit from "./pages/media/MediaEdit";
import Certificate from "./pages/certificate/Certificate";
import AddCertificate from "./pages/certificate/AddCertificate";
import CertificateDetails from "./pages/certificate/CertificateDetails";
import CertificateEdit from "./pages/certificate/CertificateEdit";
import Festival from "./pages/festival/Festival";
import AddFestival from "./pages/festival/AddFestival";
import Settings from "./pages/settings/Settings";
import Invoices from "./pages/invoices/Invoices";
import InvoicesItem from "./pages/invoices/InvoicesItem";
import { useEffect } from "react";
import SubAdminLogin from "./pages/login/SubAdminLogin";
import Role from "./pages/role/Role";
import AddRole from "./pages/role/AddRole";
import RoleEdit from "./pages/role/RoleEdit";
import NewArrival from "./pages/newArrival/NewArrival";
import AddNewArrival from "./pages/newArrival/AddNewArrival";
import G9Reels from "./pages/g9Reels/G9Reels";
import AddG9Reels from "./pages/g9Reels/AddG9Reels";
import NewArrivalDetails from "./pages/newArrival/NewArrivalDetails";
import NewArrivalEdit from "./pages/newArrival/NewArrivalEdit";
import ExploreCollection from "./pages/g9Collection/ExploreCollection";
import AddExploreCollection from "./pages/g9Collection/AddExploreCollection";
import ExploreCollectionEdit from "./pages/g9Collection/ExploreCollectionEdit";
import ExploreCollectionDetails from "./pages/g9Collection/ExploreCollectionDetails";
import NewSeoEdit from "./pages/seo/EditSeo";
import NewSeoDetails from "./pages/seo/NewSeoDetails";
import AddSeo from "./pages/seo/AddSeo";
import Seo from "./pages/seo/Seo";

function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/subadmin/sign-in" element={<SubAdminLogin />} />

        <Route element={<DefaultLayout />}>
          <Route path="/admin/dashboard" element={<Dashboard />} />
          {/* registeruser */}
          <Route path="/admin/registeruser" element={<RegisterUser />} />
          <Route
            path="/admin/registerUser-details/:id"
            element={<RegisterUserDetails />}
          />
          <Route
            path="/admin/user-totalorder/:id"
            element={<UserTotalOrder />}
          />
          {/* Role  */}
          <Route path="/admin/role" element={<Role />} />
          <Route path="/admin/addrole" element={<AddRole />} />
          <Route path="/admin/role-edit" element={<RoleEdit />} />
          {/* offer bar  */}
          <Route path="/admin/offerbar" element={<Offerbar />} />
          <Route path="/admin/addofferbar" element={<AddOfferbar />} />
          <Route
            path="/admin/offerbar-details/:id"
            element={<OfferbarDetails />}
          />
          <Route path="/admin/offerbar-edit" element={<OfferbarEdit />} />
          {/* Festival */}
          <Route path="/admin/festival" element={<Festival />} />
          <Route path="/admin/addfestival" element={<AddFestival />} />
          {/* Slider */}
          <Route path="/admin/slider" element={<Slider />} />
          <Route path="/admin/addslider" element={<AddSlider />} />
          // In your App.js or routing file
          <Route
            path="/admin/explore-collection"
            element={<ExploreCollection />}
          />
          <Route
            path="/admin/add-explore-collection"
            element={<AddExploreCollection />}
          />
          <Route
            path="/admin/explore-collection-edit/:id"
            element={<ExploreCollectionEdit />}
          />
          <Route
            path="/admin/explore-collection-details/:id"
            element={<ExploreCollectionDetails />}
          />
          {/* New Arrival */}
          <Route path="/admin/new-arrival" element={<NewArrival />} />
          <Route path="/admin/add-new-arrival" element={<AddNewArrival />} />
          <Route
            path="/admin/new-arrival-details/:id"
            element={<NewArrivalDetails />}
          />
          <Route
            path="/admin/new-arrival-edit/:id"
            element={<NewArrivalEdit />}
          />
          {/* G9 Reels */}
          <Route path="/admin/g9-reels" element={<G9Reels />} />
          <Route path="/admin/add-g9-reels" element={<AddG9Reels />} />
          {/* Order  */}
          <Route path="/admin/order" element={<Order />} />
          <Route path="/admin/totalitem/:id" element={<TotalItems />} />
          <Route path="/admin/order-details/:id" element={<OrderDetails />} />
          {/* Invoices  */}
          <Route path="/admin/invoices" element={<Invoices />} />
          <Route path="/admin/invoice-item/:id" element={<InvoicesItem />} />
          {/* Sub category  */}
          <Route path="/admin/subcategory" element={<SubCategory />} />
          <Route path="/admin/addsubcategory" element={<AddSubCategory />} />
          <Route
            path="/admin/subcategory-details/:id"
            element={<SubCategoryDetails />}
          />
          <Route path="/admin/subcategory-edit" element={<SubCategoryEdit />} />
          {/* products  */}
          <Route path="/admin/products" element={<Products />} />
          <Route path="/admin/addproducts" element={<AddProducts />} />
          <Route path="/admin/products-edit" element={<ProductsEdit />} />
          <Route
            path="/admin/products-details/:id"
            element={<ProductsDetails />}
          />
          {/* Metals  */}
          <Route path="/admin/materials/metal" element={<Metals />} />
          <Route path="/admin/materials/addmetal" element={<AddMetals />} />
          <Route
            path="/admin/materials/metal-details/:id"
            element={<MetalsDetails />}
          />
          <Route path="/admin/materials/metal-edit" element={<MetalEdit />} />
          {/* stoneShape  */}
          <Route path="/admin/materials/stoneshape" element={<StoneShape />} />
          <Route
            path="/admin/materials/addstoneshape"
            element={<AddStoneShape />}
          />
          <Route
            path="/admin/materials/stoneshape-details/:id"
            element={<StoneShapeDetails />}
          />
          <Route
            path="/admin/materials/stoneshape-edit"
            element={<StoneShapeEdit />}
          />
          {/* GoldPurity */}
          <Route path="/admin/materials/goldpurity" element={<GoldPurity />} />
          <Route
            path="/admin/materials/addgoldpurity"
            element={<AddGoldPurity />}
          />
          <Route
            path="/admin/materials/goldpurity-details/:id"
            element={<GoldPurityDetails />}
          />
          <Route
            path="/admin/materials/goldpurity-edit"
            element={<GoldPurityEdit />}
          />
          {/* Certificate */}
          <Route path="/admin/certificate" element={<Certificate />} />
          <Route path="/admin/addcertificate" element={<AddCertificate />} />
          <Route
            path="/admin/certificate-details/:id"
            element={<CertificateDetails />}
          />
          <Route path="/admin/certificate-edit" element={<CertificateEdit />} />
          {/* blog */}
          <Route path="/admin/blog" element={<Blog />} />
          <Route path="/admin/addblog" element={<AddBlog />} />
          <Route path="/admin/blog-details/:id" element={<BlogDetails />} />
          <Route path="/admin/blog-edit" element={<BlogEdit />} />
          {/* media  */}
          <Route path="/admin/media" element={<Media />} />
          <Route path="/admin/addmedia" element={<AddMedia />} />
          <Route path="/admin/media-details/:id" element={<MediaDetails />} />
          <Route path="/admin/media-edit" element={<MediaEdit />} />
          {/* FAQ  */}
          <Route path="/admin/faq" element={<FAQ />} />
          <Route path="/admin/addfaq" element={<AddFAQ />} />
          <Route path="/admin/faq-details/:id" element={<FAQDetails />} />
          <Route path="/admin/faq-edit" element={<FAQEdit />} />
          {/* Settings */}
          <Route path="/admin/settings" element={<Settings />} />
          {/* help & support  */}
          <Route path="/admin/help" element={<Help />} />
          <Route path="/admin/help-details/:id" element={<HelpDetails />} />
          {/* ComplaintQuery */}
          <Route path="/admin/complaintquery" element={<ComplaintQuery />} />
          <Route
            path="/admin/complaintquery-details/:id"
            element={<ComplaintQueryDetails />}
          />
          {/* policy  */}
          <Route path="/admin/policy" element={<Policy />} />
          <Route path="/admin/addpolicy" element={<AddPolicy />} />
          <Route path="/admin/policy-details/:id" element={<PolicyDetails />} />
          <Route path="/admin/policy-edit" element={<PolicyEdit />} />
          {/* category  */}
          <Route path="/admin/category" element={<Category />} />
          <Route
            path="/admin/category-details/:id"
            element={<CategoryDetails />}
          />
          {/* SEO */}
          <Route path="/admin/seo" element={<Seo />} />
          <Route path="/admin/add-seo" element={<AddSeo />} />
          <Route path="/admin/seo-details/:id" element={<NewSeoDetails />} />
          <Route path="/admin/seo-edit/:id" element={<NewSeoEdit />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
