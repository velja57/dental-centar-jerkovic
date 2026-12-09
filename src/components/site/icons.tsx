import type { SVGProps } from "react";

/*
 * Sopstvene tanke ikonice javnog sajta (mreža 24×24, linija 1.5, zaobljeni krajevi).
 * Imena su ista kao u lucide-react, pa je zamena samo promena importa. Svaka linija ima pathLength=1:
 * ikonice u sekciji sa data-reveal se iscrtaju kada uđu u ekran, a one sa klasom „ico-live“ i na prelaz mišem (globals.css).
 */

type El =
  | string
  | { c: [number, number, number] }
  | { r: [number, number, number, number, number] }
  | { e: [number, number, number, number] };

export type IconProps = SVGProps<SVGSVGElement> & { strokeWidth?: number | string };

function make(name: string, els: El[]) {
  function Icon({ className = "h-6 w-6", strokeWidth = 1.5, ...rest }: IconProps) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className={`ico ${className}`}
        {...rest}
      >
        {els.map((el, i) =>
          typeof el === "string" ? (
            <path key={i} d={el} pathLength={1} />
          ) : "c" in el ? (
            <circle key={i} cx={el.c[0]} cy={el.c[1]} r={el.c[2]} pathLength={1} />
          ) : "r" in el ? (
            <rect key={i} x={el.r[0]} y={el.r[1]} width={el.r[2]} height={el.r[3]} rx={el.r[4]} pathLength={1} />
          ) : (
            <ellipse key={i} cx={el.e[0]} cy={el.e[1]} rx={el.e[2]} ry={el.e[3]} pathLength={1} />
          ),
        )}
      </svg>
    );
  }
  Icon.displayName = name;
  return Icon;
}

// Kalendar (osnova za više ikonica)
const CAL: El[] = [{ r: [3.5, 5, 17, 15.5, 3] }, "M3.5 10h17", "M8 3v4", "M16 3v4"];
const PHONE =
  "M8.4 3.6H6.1c-1.2 0-2.1 1-2 2.2.7 7.6 6.5 13.4 14.1 14.1 1.2.1 2.2-.8 2.2-2v-2.3c0-.7-.5-1.3-1.1-1.5l-2.6-.8c-.5-.2-1.1 0-1.5.4l-1.3 1.3a12.6 12.6 0 0 1-4.9-4.9l1.3-1.3c.4-.4.6-1 .4-1.5l-.8-2.6c-.2-.7-.8-1.1-1.5-1.1z";
const TOOTH24 =
  "M12 6.4c-1.2-.8-2.3-1.2-3.5-1.2-2.2 0-3.7 1.7-3.7 4.1 0 1.6.6 2.7 1 4.1.4 1.4.6 3 1 4.5.3 1 .7 1.6 1.4 1.6.8 0 1.1-.8 1.3-1.9.3-1.4.6-2.8 1.5-2.8s1.2 1.4 1.5 2.8c.2 1.1.5 1.9 1.3 1.9.7 0 1.1-.6 1.4-1.6.4-1.5.6-3.1 1-4.5.4-1.4 1-2.5 1-4.1 0-2.4-1.5-4.1-3.7-4.1-1.2 0-2.3.4-3.5 1.2z";

export const ArrowLeft = make("ArrowLeft", ["M19 12H5", "M11 6l-6 6 6 6"]);
export const ArrowRight = make("ArrowRight", ["M5 12h14", "M13 6l6 6-6 6"]);
export const ArrowUpRight = make("ArrowUpRight", ["M7 17 17 7", "M8.5 7H17v8.5"]);
export const Award = make("Award", [{ c: [12, 9, 5.5] }, { c: [12, 9, 2.3] }, "M8.4 13.2 7.3 20.8l4.7-2.5 4.7 2.5-1.1-7.6"]);
export const BellRing = make("BellRing", [
  "M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.8H5z",
  "M10.2 20.5a2 2 0 0 0 3.6 0",
  "M3.6 8.6a8.2 8.2 0 0 1 2.2-4",
  "M20.4 8.6a8.2 8.2 0 0 0-2.2-4",
]);
export const CalendarCheck = make("CalendarCheck", [...CAL, "M9 15.2l2 2 4-4"]);
export const CalendarClock = make("CalendarClock", [
  "M20.5 11V8a3 3 0 0 0-3-3h-11a3 3 0 0 0-3 3v9.5a3 3 0 0 0 3 3H11",
  "M3.5 10h17",
  "M8 3v4",
  "M16 3v4",
  { c: [17, 17, 4] },
  "M17 15.2V17l1.3 1",
]);
export const CalendarHeart = make("CalendarHeart", [...CAL, "M12 18.4s-3.3-1.9-3.3-4.1a1.65 1.65 0 0 1 3.3-.6 1.65 1.65 0 0 1 3.3.6c0 2.2-3.3 4.1-3.3 4.1z"]);
export const CalendarPlus = make("CalendarPlus", [...CAL, "M12 12.8v5", "M9.5 15.3h5"]);
export const CalendarRange = make("CalendarRange", [...CAL, "M7.5 14h3", "M13.5 14h3", "M7.5 17h3"]);
export const Camera = make("Camera", [
  "M4 8.5c0-1.1.9-2 2-2h2l1.5-2h5l1.5 2h2c1.1 0 2 .9 2 2v9c0 1.1-.9 2-2 2H6c-1.1 0-2-.9-2-2z",
  { c: [12, 13, 3.5] },
]);
export const Car = make("Car", [
  "M4.5 17v-4.5l1.9-5C6.7 6.6 7.5 6 8.3 6h7.4c.8 0 1.6.6 1.9 1.5l1.9 5V17",
  "M4.5 12.5h15",
  { c: [7.8, 17, 1.8] },
  { c: [16.2, 17, 1.8] },
  "M9.6 17h4.8",
]);
export const Check = make("Check", ["M5 12.5l4.2 4L19 7"]);
export const ChevronDown = make("ChevronDown", ["M6 9.5l6 6 6-6"]);
export const ChevronLeft = make("ChevronLeft", ["M14.5 6l-6 6 6 6"]);
export const ChevronRight = make("ChevronRight", ["M9.5 6l6 6-6 6"]);
export const CircleCheck = make("CircleCheck", [{ c: [12, 12, 8.5] }, "M8.3 12.3l2.5 2.4 5-5"]);
export const Clock = make("Clock", [{ c: [12, 12, 8.5] }, "M12 7.5V12l3 2"]);
export const Copy = make("Copy", [{ r: [8.5, 8.5, 11, 11, 2.5] }, "M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"]);
export const CreditCard = make("CreditCard", [{ r: [3, 5.5, 18, 13, 2.5] }, "M3 10h18", "M6.5 15h3"]);
export const DoorOpen = make("DoorOpen", ["M14 4.8 6 3.5V20l8 1.5z", "M14 4.5h3.5v16", "M3.5 20.5H6", "M17.5 20.5h3", "M11.3 12.6v.3"]);
export const Download = make("Download", ["M12 4v11", "M7.5 11l4.5 4.5 4.5-4.5", "M5 19.5h14"]);
export const Eye = make("Eye", ["M2.8 12s3.4-6.5 9.2-6.5 9.2 6.5 9.2 6.5-3.4 6.5-9.2 6.5S2.8 12 2.8 12z", { c: [12, 12, 2.8] }]);
export const EyeOff = make("EyeOff", [
  "M9.9 5.8c.7-.2 1.4-.3 2.1-.3 5.8 0 9.2 6.5 9.2 6.5a16 16 0 0 1-2.4 3.3",
  "M6.6 7.1C4.1 8.8 2.8 12 2.8 12s3.4 6.5 9.2 6.5c1.7 0 3.2-.5 4.4-1.3",
  "M10 10a2.8 2.8 0 0 0 4 4",
  "M4 4l16 16",
]);
export const FileText = make("FileText", [
  "M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z",
  "M14 3.5V8h4.5",
  "M9 12.5h6",
  "M9 16h6",
]);
export const Gift = make("Gift", [
  { r: [4, 8.5, 16, 4, 1.2] },
  "M5.5 12.5v6.5a1.5 1.5 0 0 0 1.5 1.5h10a1.5 1.5 0 0 0 1.5-1.5v-6.5",
  "M12 8.5v12",
  "M12 8.5C10.4 8.5 7.6 8 7.6 6s3-1.9 4.4 2.5z",
  "M12 8.5c1.6 0 4.4-.5 4.4-2.5s-3-1.9-4.4 2.5z",
]);
export const HeartHandshake = make("HeartHandshake", [
  "M12 19.5S4 14.8 4 9.3A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 8 1.9c0 5.5-8 10.2-8 10.2z",
  "M8.2 12.6l2.4-2.2 2.1 1.6 1.8-1.4 1.6 1.7",
]);
export const Info = make("Info", [{ c: [12, 12, 8.5] }, "M12 11v5.5", "M12 7.9v.2"]);
export const Link2 = make("Link2", ["M9 17H7.5a5 5 0 0 1 0-10H9", "M15 7h1.5a5 5 0 0 1 0 10H15", "M8.5 12h7"]);
export const ListChecks = make("ListChecks", ["M4 7l1.6 1.5L8.5 5.6", "M4 15l1.6 1.5 2.9-2.9", "M11.5 7h8.5", "M11.5 15h8.5"]);
export const LoaderCircle = make("LoaderCircle", ["M20.5 12a8.5 8.5 0 1 1-5.9-8.1"]);
export const LogOut = make("LogOut", ["M9.5 20H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h3.5", "M15.5 16.5 20 12l-4.5-4.5", "M20 12H9.5"]);
export const Mail = make("Mail", [{ r: [3, 5.5, 18, 13, 2.5] }, "M4 7.5l8 6 8-6"]);
export const MapPin = make("MapPin", ["M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z", { c: [12, 10, 2.4] }]);
export const Menu = make("Menu", ["M4 7h16", "M4 12h16", "M4 17h10"]);
export const MessageCircle = make("MessageCircle", ["M20 11.5a8 8 0 0 1-11.6 7.2L4 20l1.3-4.2A8 8 0 1 1 20 11.5z"]);
export const MessagesSquare = make("MessagesSquare", [
  "M4 6.5c0-1.1.9-2 2-2h8c1.1 0 2 .9 2 2V11c0 1.1-.9 2-2 2H8l-4 3z",
  "M16 9h2c1.1 0 2 .9 2 2v9l-4-3h-6c-1.1 0-2-.9-2-2v-2",
]);
export const MoveHorizontal = make("MoveHorizontal", ["M3.5 12h17", "M7 8.5 3.5 12 7 15.5", "M17 8.5l3.5 3.5-3.5 3.5"]);
export const Navigation = make("Navigation", ["M4 11 20 4l-7 16-2-7z"]);
export const Nfc = make("Nfc", ["M6 9.2a4 4 0 0 1 0 5.6", "M9.5 6.8a7.5 7.5 0 0 1 0 10.4", "M13 4.5a11 11 0 0 1 0 15"]);
export const Phone = make("Phone", [PHONE]);
export const PhoneCall = make("PhoneCall", [PHONE, "M14.5 3.5a6 6 0 0 1 6 6", "M14.5 7a2.5 2.5 0 0 1 2.5 2.5"]);
export const PhoneIncoming = make("PhoneIncoming", [PHONE, "M20.5 3.5 15 9", "M15 4.5V9h4.5"]);
export const Printer = make("Printer", ["M7 8.5V4h10v4.5", { r: [3.5, 8.5, 17, 8, 2] }, "M7 14.5h10V20H7z", "M17 11.5h.01"]);
export const ReceiptText = make("ReceiptText", [
  "M6 3.5h12v17l-2-1.3-2 1.3-2-1.3-2 1.3-2-1.3-2 1.3z",
  "M9 8h6",
  "M9 11.5h6",
  "M9 15h3.5",
]);
export const RotateCw = make("RotateCw", ["M20 4.5v5h-5", "M19.6 9.5A8 8 0 1 0 20 13.5"]);
export const Search = make("Search", [{ c: [11, 11, 6.5] }, "M20 20l-4.4-4.4"]);
export const Share2 = make("Share2", [{ c: [18, 5.5, 2.5] }, { c: [6, 12, 2.5] }, { c: [18, 18.5, 2.5] }, "M8.2 10.8l7.6-4.1", "M8.2 13.2l7.6 4.1"]);
export const ShieldCheck = make("ShieldCheck", ["M12 3.5l7 2.6v5.4c0 4.6-3 7.8-7 9-4-1.2-7-4.4-7-9V6.1z", "M9 12l2.2 2.2 4.1-4.2"]);
export const Siren = make("Siren", [
  "M6.5 17v-5a5.5 5.5 0 0 1 11 0v5",
  "M4.5 20.5h15v-2a1.5 1.5 0 0 0-1.5-1.5H6a1.5 1.5 0 0 0-1.5 1.5z",
  "M12 2.5V4",
  "M4 6l1.2 1",
  "M20 6l-1.2 1",
  "M10 12a2 2 0 0 1 2-2",
]);
export const Smile = make("Smile", [{ c: [12, 12, 8.5] }, "M8.5 14a4.2 4.2 0 0 0 7 0", "M9 9.8v.4", "M15 9.8v.4"]);
export const Sparkles = make("Sparkles", [
  "M10.5 3c.5 3.3 2.2 5 5.5 5.5-3.3.5-5 2.2-5.5 5.5-.5-3.3-2.2-5-5.5-5.5 3.3-.5 5-2.2 5.5-5.5z",
  "M18 13.5c.3 1.6 1 2.3 2.5 2.5-1.5.3-2.2 1-2.5 2.5-.3-1.5-1-2.2-2.5-2.5 1.5-.2 2.2-.9 2.5-2.5z",
]);
export const Star = make("Star", ["M12 3.6l2.5 5.2 5.6.7-4.1 3.9 1 5.6L12 16.3 7 19l1-5.6-4.1-3.9 5.6-.7z"]);
export const Tooth = make("Tooth", [TOOTH24]);
export const TrainFront = make("TrainFront", [
  { r: [5.5, 3.5, 13, 13, 3] },
  "M5.5 10.5h13",
  "M9 13.6h.01",
  "M15 13.6h.01",
  "M8 20.5l1.5-4",
  "M16 20.5l-1.5-4",
  "M9.5 6.6h5",
]);
export const UserRound = make("UserRound", [{ c: [12, 8.5, 4] }, "M4.5 20.5a7.5 7.5 0 0 1 15 0"]);
export const Users = make("Users", [{ c: [9, 8.5, 3.5] }, "M3 19.5a6 6 0 0 1 12 0", "M15.5 5.2a3.5 3.5 0 0 1 0 6.6", "M17.5 14.2a6 6 0 0 1 3.5 5.3"]);
export const X = make("X", ["M6 6l12 12", "M18 6 6 18"]);
