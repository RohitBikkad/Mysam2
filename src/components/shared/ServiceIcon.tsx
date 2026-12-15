import {
  Award,
  Building2,
  Camera,
  Droplets,
  Fish,
  Footprints,
  HeartHandshake,
  HeartPulse,
  Home,
  MessageCircleHeart,
  PawPrint,
  Scissors,
  Sofa,
  Sparkles,
  Stethoscope,
  UtensilsCrossed,
  Video,
} from "lucide-react";

export function ServiceIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case "Scissors":
      return <Scissors className={className} />;
    case "Stethoscope":
      return <Stethoscope className={className} />;
    case "HeartPulse":
      return <HeartPulse className={className} />;
    case "Home":
      return <Home className={className} />;
    case "Footprints":
      return <Footprints className={className} />;
    case "Award":
      return <Award className={className} />;
    case "Camera":
      return <Camera className={className} />;
    case "Fish":
      return <Fish className={className} />;
    case "HeartHandshake":
      return <HeartHandshake className={className} />;
    case "Building2":
      return <Building2 className={className} />;
    case "Sofa":
      return <Sofa className={className} />;
    case "UtensilsCrossed":
      return <UtensilsCrossed className={className} />;
    case "MessageCircleHeart":
      return <MessageCircleHeart className={className} />;
    case "Sparkles":
      return <Sparkles className={className} />;
    case "Droplets":
      return <Droplets className={className} />;
    case "Video":
      return <Video className={className} />;
    default:
      return <PawPrint className={className} />;
  }
}

