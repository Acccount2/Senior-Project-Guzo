// Icons re exports the small lucide based icon components used throughout the admin interface.

import {
  LayoutDashboard,
  MapPin,
  Route,
  Users,
  Settings,
  BarChart3,
  PieChart,
  Calendar,
  Package,
  Image,
  Layers,
  ChevronDown,
  ChevronUp,
  Menu,
  Bell,
  Search,
  User,
  LogOut,
  Plus,
  Edit,
  Trash2,
  Eye,
  Filter,
  Download,
  Upload,
  Save,
  X,
  Check,
  AlertCircle,
  Info,
  Home,
  Star,
  Heart,
  MessageSquare,
  Mail,
  Phone,
  Shield,
  TrendingUp,
  ArrowLeft,
  ArrowRight,
  Tag,
  DollarSign,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Clock,
  Globe
} from 'lucide-react';

// Navigation and dashboard icons.
export const GridIcon = () => <LayoutDashboard className="w-5 h-5" />;
export const MapPinIcon = () => <MapPin className="w-5 h-5" />;
export const RouteIcon = () => <Route className="w-5 h-5" />;
export const UsersIcon = () => <Users className="w-5 h-5" />;
export const SettingsIcon = () => <Settings className="w-5 h-5" />;
export const AnalyticsIcon = () => <BarChart3 className="w-5 h-5" />;
export const PieChartIcon = () => <PieChart className="w-5 h-5" />;
export const CalenderIcon = () => <Calendar className="w-5 h-5" />;
export const CalendarIcon = () => <Calendar className="w-5 h-5" />;
export const PackageIcon = () => <Package className="w-5 h-5" />;
export const ImageIcon = () => <Image className="w-5 h-5" />;
export const LayersIcon = () => <Layers className="w-5 h-5" />;
export const MoreVertical = () => <MoreVertical className="w-5 h-5" />;
export const UserX =() => <UserX className="w-5 h-5" />;
export const UserCheck =() => <UserCheck className="w-5 h-5" />;
export const CheckCircle = () => <Check className="w-5 h-5" />;

// Shared interface icons.
export const ChevronDownIcon = ({ className, ...props }) => (
  <ChevronDown className={`w-5 h-5 ${className}`} {...props} />
);
export const ChevronUpIcon = ({ className, ...props }) => (
  <ChevronUp className={`w-5 h-5 ${className}`} {...props} />
);
export const MenuIcon = () => <Menu className="w-6 h-6" />;
export const BellIcon = () => <Bell className="w-5 h-5" />;
export const SearchIcon = () => <Search className="w-5 h-5" />;
export const UserCircleIcon = () => <User className="w-5 h-5" />;
export const UserIcon = () => <User className="w-5 h-5" />;
export const LogOutIcon = () => <LogOut className="w-5 h-5" />;
export const CulturalIcon = () => <Globe className="w-5 h-5" />;

// Row and toolbar action icons.
export const PlusIcon = () => <Plus className="w-4 h-4" />;
export const EditIcon = () => <Edit className="w-4 h-4" />;
export const DeleteIcon = () => <Trash2 className="w-4 h-4" />;
export const ViewIcon = () => <Eye className="w-4 h-4" />;
export const EyeIcon = () => <Eye className="w-4 h-4" />;
export const FilterIcon = () => <Filter className="w-4 h-4" />;
export const DownloadIcon = () => <Download className="w-4 h-4" />;
export const UploadIcon = () => <Upload className="w-4 h-4" />;
export const SaveIcon = () => <Save className="w-4 h-4" />;
export const CloseIcon = () => <X className="w-4 h-4" />;
export const XMarkIcon = () => <X className="w-4 h-4" />;
export const CheckIcon = () => <Check className="w-4 h-4" />;
export const ArrowLeftIcon = () => <ArrowLeft className="w-4 h-4" />;
export const ArrowRightIcon = () => <ArrowRight className="w-4 h-4" />;
export const TagIcon = () => <Tag className="w-4 h-4" />;
export const CurrencyIcon = () => <DollarSign className="w-4 h-4" />;
export const PhotoIcon = () => <Image className="w-5 h-5" />;
export const TrashIcon = () => <Trash2 className="w-4 h-4" />;
export const PlusCircleIcon = () => <Plus className="w-6 h-6" />;
export const DocumentTextIcon = () => <Package className="w-5 h-5" />;
export const GlobeAltIcon = () => <Globe className="w-5 h-5" />;
export const BuildingOfficeIcon = () => <BuildingOfficeIcon className="w-5 h-5" />;

// Status and feedback icons.
export const AlertIcon = () => <AlertCircle className="w-5 h-5" />;
export const InfoIcon = () => <Info className="w-5 h-5" />;

// Travel themed icons.
export const HomeIcon = () => <Home className="w-5 h-5" />;
export const StarIcon = () => <Star className="w-4 h-4" />;
export const HeartIcon = () => <Heart className="w-4 h-4" />;
export const MessageIcon = () => <MessageSquare className="w-5 h-5" />;
export const MailIcon = () => <Mail className="w-4 h-4" />;
export const PhoneIcon = () => <Phone className="w-4 h-4" />;
export const ShieldIcon = () => <Shield className="w-5 h-5" />;
export const TrendingUpIcon = () => <TrendingUp className="w-5 h-5" />;
export const ArrowUpIcon = () => <ArrowUp className="w-4 h-4" />;
export const ArrowDownIcon = () => <ArrowDown className="w-4 h-4" />;
export const RefreshIcon = () => <RefreshCw className="w-4 h-4" />;
export const DollarSignIcon = () => <DollarSign className="w-4 h-4" />;
export const ClockIcon = () => <Clock className="w-4 h-4" />;
export const GlobeIcon = () => <Globe className="w-4 h-4" />;
export const XIcon = () => <X className="w-4 h-4" />;
export const PencilIcon = () => <Edit className="w-4 h-4" />;
export const ChartBarIcon = () => <BarChart3 className="w-5 h-5" />;
export const CheckCircleIcon = () => <Check className="w-5 h-5" />;

// Horizontal dots shown as a placeholder when the sidebar is collapsed.
export const HorizontaLDots = ({ className }) => (
  <div className={`flex justify-center space-x-1 ${className}`}>
    <div className="w-1 h-1 bg-neutral-400 rounded-full"></div>
    <div className="w-1 h-1 bg-neutral-400 rounded-full"></div>
    <div className="w-1 h-1 bg-neutral-400 rounded-full"></div>
  </div>
);
