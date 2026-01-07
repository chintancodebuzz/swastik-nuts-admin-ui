import {
  BlogIcon,
  CategoryIcon,
  CertificateIcon,
  ComplaintQueryIcon,
  DashboardIcon,
  FAQIcon,
  FestivalIcons,
  G9CollectionIcon,
  G9ReelsIcon,
  HelpIcon,
  InvoicesIcon,
  LogOutIcon,
  MaterialIcon,
  MediaIcon,
  NewArrivalIcon,
  OfferBarIcon,
  OrderIcon,
  PolicyIcon,
  ProductIcon,
  RoleIcon,
  SettingsIcon,
  SliderIcon,
  SubcategoryIcon,
  UserlistIcon,
} from "../../assets/IconsList";
import { MdCollections } from "react-icons/md";
import { MdFiberNew } from "react-icons/md";
import { PiFilmReelFill } from "react-icons/pi";
import { RiSeoFill } from "react-icons/ri";

export const SidebarData = [
  {
    label: "Dashboard",
    icon: <DashboardIcon />,
    route: "/admin/dashboard",
  },
  {
    label: "Register Users",
    icon: <UserlistIcon />,
    route: "/admin/registeruser",
  },
  // {
  //   label: "Roles",
  //   icon: <RoleIcon />,
  //   route: "/admin/role",
  // },
  // {
  //   label: "SEO",
  //   icon: <RiSeoFill />,
  //   route: "/admin/seo",
  // },
  {
    label: "Offer Bar",
    icon: <OfferBarIcon />,
    route: "/admin/offerbar",
  },
  {
    label: "Festival Offer",
    icon: <FestivalIcons />,
    route: "/admin/festival",
  },
  {
    label: "Banners",
    icon: <SliderIcon />,
    route: "/admin/slider",
  },
  // {
  //   label: "G9 Collection",
  //   icon: <MdCollections />,
  //   route: "/admin/explore-collection",
  // },
  // {
  //   label: "G9 Reels",
  //   icon: <PiFilmReelFill />,
  //   route: "/admin/g9-reels",
  // },
  {
    label: "New Arrival",
    icon: <MdFiberNew />,
    route: "/admin/new-arrival",
  },
  {
    label: "Orders",
    icon: <OrderIcon />,
    route: "/admin/order",
  },
  // {
  //   label: "Invoices",
  //   icon: <InvoicesIcon />,
  //   route: "/admin/invoices",
  // },
  {
    label: "Sub Category",
    icon: <CategoryIcon />,
    route: "/admin/subcategory",
  },
  // {
  //   label: "Products",
  //   icon: <ProductIcon />,
  //   route: "/admin/products",
  // },
  // {
  //   label: "Materials",
  //   icon: <MaterialIcon />,
  //   children: [
  //     {
  //       label: "Metals",
  //       route: "/admin/materials/metal",
  //     },
  //     {
  //       label: "Stone Shape",
  //       route: "/admin/materials/stoneshape",
  //     },
  //     {
  //       label: "Gold Purity",
  //       route: "/admin/materials/goldpurity",
  //     },
  //   ],
  // },
  // {
  //     label: "Category",
  //     icon: <CategoryIcon />,
  //     route: "/admin/category",
  // },
  // {
  //   label: "Certificate",
  //   icon: <CertificateIcon />,
  //   route: "/admin/certificate",
  // },
  {
    label: "Blogs",
    icon: <BlogIcon />,
    route: "/admin/blog",
  },
  // {
  //   label: "Media",
  //   icon: <MediaIcon />,
  //   route: "/admin/media",
  // },
  {
    label: "FAQ's",
    icon: <FAQIcon />,
    route: "/admin/faq",
  },
  // {
  //   label: "Settings",
  //   icon: <SettingsIcon />,
  //   route: "/admin/settings",
  // },
  // {
  //   label: "Help & Support",
  //   icon: <HelpIcon />,
  //   route: "/admin/help",
  // },
  // {
  //   label: "Complaint Query",
  //   icon: <ComplaintQueryIcon />,
  //   route: "/admin/complaintquery",
  // },
  // {
  //   label: "Policies",
  //   icon: <PolicyIcon />,
  //   route: "/admin/policy",
  // },

  {
    label: "Logout",
    icon: <LogOutIcon />,
    onClick: "logout",
  },
];

export const DashboardContent = [
  {
    title: "Total Register Users",
    icon: <UserlistIcon />,
    apiCount: "totalUser",
    route: "/admin/registeruser",
  },
  {
    title: "Total Offer Bar",
    icon: <OfferBarIcon />,
    apiCount: "totalOfferbar",
    route: "/admin/offerbar",
  },
  {
    title: "Total Festival Offer",
    icon: <FestivalIcons />,
    apiCount: "totalfestivalOffer",
    route: "/admin/festival",
  },
  {
    title: "Total Banners",
    icon: <SliderIcon />,
    apiCount: "totalSlider",
    route: "/admin/slider",
  },
  {
    title: "Total G9 Collection",
    icon: <MdCollections />,
    apiCount: "totalexploreCollection",
    route: "/admin/explore-collection",
  },
  {
    title: "Total New Arrival",
    icon: <MdFiberNew />,
    apiCount: "totalnewArrival",
    route: "/admin/new-arrival",
  },
  {
    title: "Total Reels",
    icon: <PiFilmReelFill />,
    apiCount: "totalReels",
    route: "/admin/g9-reels",
  },
  {
    title: "Total Orders",
    icon: <OrderIcon />,
    apiCount: "totalOrders",
    route: "/admin/order",
  },

  // {
  //     title: 'Total Categorys',
  //     icon: <CategoryIcon />,
  //     apiCount: "totalCategory",
  //     route: "/admin/dashborad"
  // },
  {
    title: "Total Sub Category",
    icon: <CategoryIcon />,
    apiCount: "totalSubcategory",
    route: "/admin/subcategory",
  },
  {
    title: "Total Products",
    icon: <DashboardIcon />,
    apiCount: "totalProducts",
    route: "/admin/products",
  },

  {
    title: "Total Certificate",
    icon: <CertificateIcon />,
    apiCount: "totalCertificate",
    route: "/admin/certificate",
  },
  {
    title: "Total Blogs",
    icon: <BlogIcon />,
    apiCount: "totalBlogs",
    route: "/admin/blog",
  },
  {
    title: "Total Media",
    icon: <MediaIcon />,
    apiCount: "totalmedia",
    route: "/admin/media",
  },
  {
    title: "Total FAQ's",
    icon: <FAQIcon />,
    apiCount: "totalFaqs",
    route: "/admin/faq",
  },
  {
    title: "Total Help & Support",
    icon: <HelpIcon />,
    apiCount: "totalcontactUs",
    route: "/admin/help",
  },
  {
    title: "Total Complaint Query",
    icon: <ComplaintQueryIcon />,
    apiCount: "totalComplaintQuery",
    route: "/admin/complaintquery",
  },
  {
    title: "Total Policies",
    icon: <PolicyIcon />,
    apiCount: "totalpolicy",
    route: "/admin/policy",
  },
];

export const accessOptions = [
  {
    id: 1,
    label: "Register User",
    value: "registeruser",
    pathname: "/admin/registeruser",
  },
  {
    id: 2,
    label: "SEO",
    value: "seo",
    pathname: "/admin/seo",
  },
  { id: 3, label: "Offer Bar", value: "offerbar", pathname: "/admin/offerbar" },
  {
    id: 4,
    label: "Festival Offer",
    value: "festivaloffer",
    pathname: "/admin/festival",
  },
  { id: 5, label: "Banners", value: "banners", pathname: "/admin/slider" },
  {
    id: 6,
    label: "G9 Collection",
    value: "g9collection",
    pathname: "/admin/explore-collection",
  },
  {
    id: 7,
    label: "New Arrival",
    value: "newarrival",
    pathname: "/admin/new-arrival",
  },
  { id: 8, label: "G9 Reels", value: "g9reels", pathname: "/admin/g9-reels" },
  { id: 9, label: "Orders", value: "orders", pathname: "/admin/order" },
  { id: 10, label: "Invoices", value: "invoices", pathname: "/admin/invoices" },
  {
    id: 11,
    label: "Sub Category",
    value: "sub-category",
    pathname: "/admin/subcategory",
  },
  { id: 12, label: "Products", value: "products", pathname: "/admin/products" },
  {
    id: 13,
    label: "Materials",
    value: "materials",
    children: [
      { label: "Metal", pathname: "/admin/materials/metal" },
      { label: "Stone Shape", pathname: "/admin/materials/stoneshape" },
      { label: "Gold Purity", pathname: "/admin/materials/goldpurity" },
    ],
  },

  {
    id: 14,
    label: "Certificate",
    value: "certificate",
    pathname: "/admin/certificate",
  },
  { id: 15, label: "Blog", value: "blog", pathname: "/admin/blog" },
  { id: 16, label: "Media", value: "media", pathname: "/admin/media" },
  { id: 17, label: "FAQ's", value: "faq", pathname: "/admin/faq" },
  { id: 18, label: "Settings", value: "settings", pathname: "/admin/settings" },
  { id: 19, label: "Help & Support", value: "help", pathname: "/admin/help" },
  {
    id: 20,
    label: "Complaint Query",
    value: "complaintquery",
    pathname: "/admin/complaintquery",
  },
  { id: 21, label: "Policies", value: "policy", pathname: "/admin/policy" },
];

export const allRoutes = [
  { value: "/", label: "Home" },
  // { value: "/sign-in", label: "Sign In" },
  // { value: "/sign-up", label: "Sign Up" },
  // { value: "/forgot-password", label: "Forgot Password" },
  { value: "/about", label: "About Us" },
  { value: "/blogs-media/:type", label: "Blogs & Media" },
  { value: "/blogs-details/:id", label: "Blog Details" },
  { value: "/faqs", label: "FAQs" },
  { value: "/contact-us", label: "Contact Us" },
  { value: "/legal-documents", label: "Legal Documents" },
  { value: "/ask-price", label: "Ask Price" },
  // { value: "/ask-price/:id", label: "Ask Price Details" },
  // { value: "/complaint-query", label: "Complaint Query" },
  // { value: "/cart", label: "Cart" },
  // { value: "/cart/checkout", label: "Checkout" },
  // { value: "/cart/checkout/completed", label: "Order Confirmation" },
  // { value: "/policy/:id", label: "Policy Dynamic" },

  // Account routes
  // { value: "/account", label: "My Account" },
  // { value: "/account/edit/:id", label: "Edit Account" },
  // { value: "/change-password", label: "Change Password" },
  // { value: "/orders", label: "My Orders" },
  // { value: "/order-details/:orderId", label: "Order Details" },
  // { value: "/address", label: "Address" },
  // { value: "/address/create", label: "Create Address" },
  // { value: "/address/edit/:id", label: "Edit Address" },
  // { value: "/wishlist", label: "Wishlist" },
  // { value: "/product-saved", label: "Product Saved" },

  // Dynamic product routes (will be handled separately)
  {
    value: "/product/:categoryId?/:subCategoryId",
    label: "Products (Dynamic)",
  },
  { value: "/product-details/:productId", label: "Product Details (Dynamic)" },
];
