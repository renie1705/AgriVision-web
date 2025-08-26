
import {
  Leaf,
  Sprout,
  Sun,
  CloudRain,
  Wind,
  Thermometer,
  Droplets,
  TestTube,
  Map,
  Calendar,
  BarChartHorizontal,
  Upload,
  Tractor,
  Loader2,
  Bot,
  MessageSquare,
  Send,
  type LucideIcon,
  Globe,
} from "lucide-react";

const GoogleIcon = () => (
    <svg role="img" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4">
      <title>Google</title>
      <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.85 3.18-1.73 4.1-1.02 1.02-2.62 1.98-4.48 1.98-3.52 0-6.43-2.88-6.43-6.43s2.91-6.43 6.43-6.43c2 0 3.26.85 4.02 1.62l2.6-2.6C16.92 3.99 14.92 3 12.48 3c-5.2 0-9.4 4.2-9.4 9.4s4.2 9.4 9.4 9.4c2.56 0 4.68-.85 6.2-2.38 1.56-1.56 2.28-3.88 2.28-6.75 0-.57-.05-.92-.12-1.28H12.48z" />
    </svg>
);


export type Icon = LucideIcon;

export const Icons = {
  logo: Tractor,
  leaf: Leaf,
  sprout: Sprout,
  sun: Sun,
  rain: CloudRain,
  wind: Wind,
  thermometer: Thermometer,
  droplets: Droplets,
  testTube: TestTube,
  map: Map,
  calendar: Calendar,
  chart: BarChartHorizontal,
  upload: Upload,
  spinner: Loader2,
  bot: Bot,
  message: MessageSquare,
  send: Send,
  google: GoogleIcon,
};
