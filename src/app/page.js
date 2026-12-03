"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import Image from "next/image";
import { useTranslation } from "@/lib/useTranslation";
import PageLoader from "@/components/ui/PageLoader";
import HomeOverviewSkeleton from "@/components/ui/HomeOverviewSkeleton";
import { preloadImage, getOptimizedImageUrl, shimmerBlurDataUrl } from "@/lib/image-utils";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

import { getBDDateStr, getBDMonthYear, getBDNow } from "@/lib/date-utils";

function todayDateString() {
  return getBDDateStr();
}

function MessSimulator({ isBn }) {
  const [calcBazaar, setCalcBazaar] = useState(6000);
  const [calcMeals, setCalcMeals] = useState(120);
  const [calcMyMeals, setCalcMyMeals] = useState(30);
  const [calcDeposit, setCalcDeposit] = useState(2000);

  const simulatedMealRate = calcMeals > 0 ? (calcBazaar / calcMeals).toFixed(2) : "0.00";
  const simulatedMyBill = calcMeals > 0 ? ((calcBazaar / calcMeals) * calcMyMeals).toFixed(0) : "0";
  const simulatedBalance = calcDeposit - Number(simulatedMyBill);

  return (
    <div className="w-full rounded-3xl bg-white/85 dark:bg-slate-900/85 backdrop-blur-xl p-6 shadow-[0_15px_40px_rgba(0,0,0,0.08)] border border-gray-200/80 dark:border-slate-800 relative overflow-hidden transition-all duration-300">
      <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-orange-500/30 to-transparent pointer-events-none" />
      <div className="absolute top-0 right-0 w-24 h-24 bg-orange-100/40 dark:bg-orange-950/20 rounded-full blur-xl pointer-events-none" />

      {/* Widget Header */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-slate-800/60 mb-5">
        <div className="flex items-center gap-2">
          <span className="text-lg">📊</span>
          <h3 className="font-display font-bold text-sm text-gray-900 dark:text-slate-100">
            {isBn ? "লাইভ হিসাব ক্যালকুলেটর" : "Live Bill Simulator"}
          </h3>
        </div>
        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400">
          Interactive
        </span>
      </div>

      {/* Input Slider 1: Total Bazaar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
          <span>{isBn ? "মোট বাজার খরচ" : "Total Bazaar Cost"}</span>
          <span className="text-orange-500 font-mono">৳{calcBazaar}</span>
        </div>
        <input
          type="range"
          min="1000"
          max="20000"
          step="500"
          value={calcBazaar}
          onChange={(e) => setCalcBazaar(Number(e.target.value))}
          className="w-full accent-orange-500 cursor-pointer h-1.5 bg-gray-100 dark:bg-slate-800 rounded-lg appearance-none"
        />
      </div>

      {/* Input Slider 2: Total Meals */}
      <div className="mb-4">
        <div className="flex justify-between text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
          <span>{isBn ? "মোট মিল সংখ্যা" : "Total Mess Meals"}</span>
          <span className="text-orange-500 font-mono">{calcMeals}</span>
        </div>
        <input
          type="range"
          min="20"
          max="500"
          step="10"
          value={calcMeals}
          onChange={(e) => {
            const val = Number(e.target.value);
            setCalcMeals(val);
            if (calcMyMeals > val) setCalcMyMeals(val);
          }}
          className="w-full accent-orange-500 cursor-pointer h-1.5 bg-gray-100 dark:bg-slate-800 rounded-lg appearance-none"
        />
      </div>

      {/* Input Slider 3: My Meals */}
      <div className="mb-4">
        <div className="flex justify-between text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
          <span>{isBn ? "আপনার মিল সংখ্যা" : "Your Meals"}</span>
          <span className="text-orange-500 font-mono">{calcMyMeals}</span>
        </div>
        <input
          type="range"
          min="0"
          max={calcMeals}
          step="1"
          value={calcMyMeals}
          onChange={(e) => setCalcMyMeals(Number(e.target.value))}
          className="w-full accent-orange-500 cursor-pointer h-1.5 bg-gray-100 dark:bg-slate-800 rounded-lg appearance-none"
        />
      </div>

      {/* Input Slider 4: Deposit */}
      <div className="mb-5">
        <div className="flex justify-between text-xs font-semibold text-gray-500 dark:text-slate-400 mb-1">
          <span>{isBn ? "আপনার জমা টাকা" : "Your Deposit"}</span>
          <span className="text-orange-500 font-mono">৳{calcDeposit}</span>
        </div>
        <input
          type="range"
          min="0"
          max="5000"
          step="100"
          value={calcDeposit}
          onChange={(e) => setCalcDeposit(Number(e.target.value))}
          className="w-full accent-orange-500 cursor-pointer h-1.5 bg-gray-100 dark:bg-slate-800 rounded-lg appearance-none"
        />
      </div>

      {/* Simulated Results Section */}
      <div className="bg-orange-50/50 dark:bg-orange-950/20 rounded-2xl p-4 border border-orange-100/50 dark:border-orange-900/30 grid grid-cols-2 gap-3 text-center">
        <div className="border-r border-orange-100/50 dark:border-orange-900/20">
          <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wide">
            {isBn ? "মিল রেট" : "Meal Rate"}
          </p>
          <p className="text-lg font-black text-gray-900 dark:text-slate-100 mt-0.5">
            ৳{simulatedMealRate}
          </p>
        </div>
        <div>
          <p className="text-[10px] font-bold text-gray-400 dark:text-slate-500 uppercase tracking-wide">
            {isBn ? "আপনার বিল" : "Your Bill"}
          </p>
          <p className="text-lg font-black text-gray-900 dark:text-slate-100 mt-0.5">
            ৳{simulatedMyBill}
          </p>
        </div>
        <div className="col-span-2 pt-3 border-t border-orange-100/50 dark:border-orange-900/20 flex items-center justify-between px-2">
          <span className="text-xs font-semibold text-gray-500 dark:text-slate-400">
            {simulatedBalance >= 0
              ? (isBn ? "ফেরত পাবেন (অগ্রিম)" : "Refund (Advance)")
              : (isBn ? "দিতে হবে (বাকি)" : "Due (Owe)")
            }
          </span>
          <span className={`text-base font-black ${simulatedBalance >= 0 ? "text-green-600 dark:text-green-400" : "text-[#D4453A]"}`}>
            ৳{Math.abs(simulatedBalance)}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { data: session, isPending } = authClient.useSession();
  const { t, lang } = useTranslation();

  // null = এখনো চেক করা হচ্ছে, false = mess নেই, true = mess আছে
  const [hasMess, setHasMess] = useState(() => {
    if (typeof window !== "undefined") {
      const cached = sessionStorage.getItem("user_has_mess");
      if (cached !== null) return cached === "true";
    }
    return null;
  });

  const [checkingMess, setCheckingMess] = useState(() => {
    if (typeof window !== "undefined") {
      const cached = sessionStorage.getItem("user_has_mess");
      if (cached !== null) return false;
    }
    return true;
  });

  // Today's meal counts (read-only overview)
  const [todayMeals, setTodayMeals] = useState(() => {
    if (typeof window !== "undefined") {
      const cached = sessionStorage.getItem("cached_today_meals");
      if (cached) {
        try { return JSON.parse(cached); } catch (e) { }
      }
    }
    return null;
  });
  const [mealsLoading, setMealsLoading] = useState(() => !todayMeals);
  const [mealError, setMealError] = useState("");

  // Mess info (name, manager, member count) + this month's meal rate/bill — also read-only
  const [messInfo, setMessInfo] = useState(() => {
    if (typeof window !== "undefined") {
      const cached = sessionStorage.getItem("cached_mess_info");
      if (cached) {
        try { return JSON.parse(cached); } catch (e) { }
      }
    }
    return null;
  });
  const [monthSummary, setMonthSummary] = useState(() => {
    if (typeof window !== "undefined") {
      const cached = sessionStorage.getItem("cached_month_summary");
      if (cached) {
        try { return JSON.parse(cached); } catch (e) { }
      }
    }
    return null;
  });
  const [overviewLoading, setOverviewLoading] = useState(() => !messInfo);

  const [selectedMember, setSelectedMember] = useState(null);
  const [mealSettings, setMealSettings] = useState(() => {
    if (typeof window !== "undefined") {
      const cached = sessionStorage.getItem("cached_meal_settings");
      if (cached) {
        try { return JSON.parse(cached); } catch (e) {}
      }
    }
    return null;
  });

  const today = todayDateString();

  // Fetch mess meal settings for deadlines
  useEffect(() => {
    if (!hasMess || !session?.user?.id) return;
    fetch(`${API_URL}/api/user/mess-settings/${session.user.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.mealSettings) {
          setMealSettings(data.mealSettings);
          if (typeof window !== "undefined") {
            sessionStorage.setItem("cached_meal_settings", JSON.stringify(data.mealSettings));
            sessionStorage.setItem("cached_rice_enabled", String(data.mealSettings.enableRiceManagement === true));
          }
        }
      })
      .catch((err) => console.error("Failed to load meal settings for deadlines:", err));
  }, [hasMess, session?.user?.id]);

  function isDeadlineActive(mealKey) {
    const bdNow = getBDNow();
    const currentMinutes = bdNow.hours * 60 + bdNow.minutes;

    let val = mealSettings?.[`${mealKey}Deadline`] || mealSettings?.[`${mealKey}Time`];

    let deadlineMinutes = 0;
    if (val === undefined || val === null || val === "") {
      if (mealKey === "breakfast") deadlineMinutes = 7 * 60;
      else if (mealKey === "lunch") deadlineMinutes = 11 * 60;
      else if (mealKey === "dinner") deadlineMinutes = 14 * 60;
    } else if (typeof val === "number") {
      let h = val;
      if (mealKey === "dinner" && h > 0 && h <= 12) h = h < 12 ? h + 12 : 12;
      if (mealKey === "lunch" && h > 0 && h <= 5) h += 12;
      deadlineMinutes = h * 60;
    } else if (typeof val === "string") {
      const str = val.trim();
      if (str.includes(":")) {
        const parts = str.split(":");
        let h = parseInt(parts[0]) || 0;
        let m = parseInt(parts[1]) || 0;
        if (str.toUpperCase().includes("PM") && h < 12) h += 12;
        if (str.toUpperCase().includes("AM") && h === 12) h = 0;
        deadlineMinutes = h * 60 + m;
      } else {
        let h = parseInt(str) || 0;
        if (mealKey === "dinner" && h > 0 && h <= 12) h = h < 12 ? h + 12 : 12;
        if (mealKey === "lunch" && h > 0 && h <= 5) h += 12;
        deadlineMinutes = h * 60;
      }
    }

    return currentMinutes < deadlineMinutes;
  }

  // ১. ইউজার কোনো mess-এর member কিনা চেক করা (উইথ sessionStorage ক্যাশিং)
  useEffect(() => {
    if (!session?.user?.id) {
      if (!isPending) {
        setTimeout(() => {
          setCheckingMess(false);
        }, 0);
      }
      return;
    }

    let ignore = false;
    const cacheKey = `user_has_mess_${session.user.id}`;

    // Instant cache read
    if (typeof window !== "undefined") {
      const cached = sessionStorage.getItem(cacheKey) || sessionStorage.getItem("user_has_mess");
      if (cached !== null) {
        const isMember = cached === "true";
        setTimeout(() => {
          setHasMess(isMember);
          setCheckingMess(false);
        }, 0);
      }
    }

    async function checkMembership() {
      try {
        const res = await fetch(
          `${API_URL}/api/member/messid/${session.user.id}`
        );

        if (ignore) return;

        if (res.status === 404) {
          setHasMess(false);
          if (typeof window !== "undefined") {
            sessionStorage.setItem(cacheKey, "false");
            sessionStorage.setItem("user_has_mess", "false");
          }
        } else {
          const data = await res.json();
          const exists = !!data.messId;
          setHasMess(exists);
          if (typeof window !== "undefined") {
            sessionStorage.setItem(cacheKey, String(exists));
            sessionStorage.setItem("user_has_mess", String(exists));
          }
        }
      } catch (err) {
        console.error("Failed to check mess membership:", err);
        if (!ignore && hasMess === null) setHasMess(false);
      } finally {
        if (!ignore) setCheckingMess(false);
      }
    }

    checkMembership();

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, isPending]);

  // ২. Mess পাওয়া গেলে আজকের meal status আনা (এইটা যেকোনো member এর জন্য কাজ করে, শুধু manager না)
  useEffect(() => {
    if (!hasMess || !session?.user?.id) {
      setTimeout(() => {
        setMealsLoading(false);
      }, 0);
      return;
    }

    let ignore = false;

    async function loadTodayMeals() {
      try {
        if (!todayMeals) setMealsLoading(true);
        setMealError("");

        const res = await fetch(
          `${API_URL}/api/mess/meals?userId=${session.user.id}&date=${today}`
        );

        if (ignore) return;

        if (!res.ok) {
          setMealError("Could not load today's meals.");
          return;
        }

        const data = await res.json();
        setTodayMeals(data);
        if (typeof window !== "undefined") {
          sessionStorage.setItem("cached_today_meals", JSON.stringify(data));
          if (data?.mealSettings) {
            sessionStorage.setItem("cached_meal_settings", JSON.stringify(data.mealSettings));
            sessionStorage.setItem("cached_rice_enabled", String(data.mealSettings.enableRiceManagement === true));
          }
        }
      } catch (err) {
        console.error("Failed to load today's meals:", err);
        if (!ignore && !todayMeals) setMealError("Could not load today's meals.");
      } finally {
        if (!ignore) setMealsLoading(false);
      }
    }

    loadTodayMeals();

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMess, session, today]);

  // ৩. Mess-এর নাম/manager/member সংখ্যা আর এই মাসের meal rate/bill — সব read-only
  useEffect(() => {
    if (!hasMess || !session?.user?.id) {
      setTimeout(() => {
        setOverviewLoading(false);
      }, 0);
      return;
    }

    let ignore = false;

    async function loadOverview() {
      try {
        if (!messInfo) setOverviewLoading(true);

        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();

        const [messRes, summaryRes] = await Promise.all([
          fetch(`${API_URL}/api/user/my-mess/${session.user.id}`),
          fetch(
            `${API_URL}/api/user/month-summary/${session.user.id}?month=${month}&year=${year}`
          ),
        ]);

        if (ignore) return;

        if (messRes.ok) {
          const messData = await messRes.json();
          setMessInfo(messData);
          if (typeof window !== "undefined") {
            sessionStorage.setItem("cached_mess_info", JSON.stringify(messData));
          }
        }
        if (summaryRes.ok) {
          const summaryData = await summaryRes.json();
          setMonthSummary(summaryData);
          if (typeof window !== "undefined") {
            sessionStorage.setItem("cached_month_summary", JSON.stringify(summaryData));
          }
        }
      } catch (err) {
        console.error("Failed to load mess overview:", err);
      } finally {
        if (!ignore) setOverviewLoading(false);
      }
    }

    loadOverview();

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMess, session]);

  const fonts = (
    <style jsx global>{`
      @import url("https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500&display=swap");
      .font-display {
        font-family: "Space Grotesk", sans-serif;
      }
      .font-body {
        font-family: "Inter", sans-serif;
      }
      .font-meta {
        font-family: "IBM Plex Mono", monospace;
      }
      @keyframes fadeInUp {
        from {
          opacity: 0;
          transform: translateY(14px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      .fade-in-up {
        opacity: 0;
        animation: fadeInUp 0.6s ease-out forwards;
      }
      @keyframes float {
        0%,
        100% {
          transform: translateY(0) rotate(-2deg);
        }
        50% {
          transform: translateY(-10px) rotate(-1deg);
        }
      }
      .float-card {
        animation: float 5s ease-in-out infinite;
      }
    `}</style>
  );

  const isBn = lang === "bn";

  // চেক: ইউজার মেসে জয়েন করা মেম্বার কিনা (ক্যাশ অথবা স্টেট থেকে)
  const isKnownMessMember =
    (typeof window !== "undefined" && sessionStorage.getItem("user_has_mess") === "true") ||
    (session && hasMess === true);

  const showRiceSkeleton =
    mealSettings !== null
      ? mealSettings?.enableRiceManagement === true
      : todayMeals?.mealSettings
      ? todayMeals.mealSettings.enableRiceManagement === true
      : typeof window !== "undefined" && sessionStorage.getItem("cached_rice_enabled") === "true";

  // ১. সেশন লোড হচ্ছে
  if (isPending) {
    // শুধুমাত্র পূর্বে মেস মেম্বার হিসেবে ক্যাশ করা থাকলে হোম স্কেলিটন দেখাবে, অন্যথায় সাধারণ পেজ লোডার
    if (isKnownMessMember) {
      return <HomeOverviewSkeleton showRice={showRiceSkeleton} />;
    }
    return <PageLoader text={lang === "en" ? "Loading EasyMess..." : "EasyMess লোড হচ্ছে..."} />;
  }

  // ================= State 1: Logged out — marketing landing ================= //
  if (!session) {
    return (
      <div className="min-h-screen bg-white dark:bg-slate-950 font-body text-gray-800 dark:text-slate-200">
        {fonts}

        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 border-b border-gray-100 dark:border-slate-800/80">
          <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 bg-orange-200/30 dark:bg-orange-950/15 rounded-full blur-3xl" />
          <div className="pointer-events-none absolute top-20 right-0 w-72 h-72 bg-amber-200/30 dark:bg-amber-950/15 rounded-full blur-3xl" />

          <div className="mx-auto max-w-6xl px-6 py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left side text and CTA */}
            <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left">
              <span className="fade-in-up inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-orange-100/80 text-orange-600 dark:bg-orange-900/40 dark:text-orange-300 border border-orange-200/50 dark:border-orange-800/30 mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                {isBn ? "স্মার্ট মেস ম্যানেজার" : "Smart Mess Manager"}
              </span>

              <h1
                className="fade-in-up font-display text-4xl sm:text-5xl md:text-6xl font-black leading-tight text-gray-900 dark:text-slate-50 tracking-tight"
                style={{ animationDelay: "0.08s" }}
              >
                {isBn ? (
                  <>
                    গ্রুপ-চ্যাটের জটিল হিসাব{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-400">
                      ছাড়াই
                    </span>{" "}
                    মেস চালান
                  </>
                ) : (
                  <>
                    Run your mess{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-400">
                      without
                    </span>{" "}
                    the group-chat math
                  </>
                )}
              </h1>

              <p
                className="fade-in-up mt-6 text-base sm:text-lg text-gray-500 dark:text-slate-400 leading-relaxed max-w-xl"
                style={{ animationDelay: "0.16s" }}
              >
                {t("runMessDesc")}
              </p>

              <div
                className="fade-in-up mt-8 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
                style={{ animationDelay: "0.24s" }}
              >
                <Link
                  href="/signin"
                  className="w-full sm:w-auto text-center rounded-xl bg-[#FF6900] px-8 py-3.5 font-display text-sm font-bold text-white shadow-lg shadow-orange-500/20 hover:bg-orange-600 hover:shadow-orange-500/30 transition duration-200 active:scale-95"
                >
                  {t("loginToGetStarted")}
                </Link>
                <a
                  href="#how-it-works"
                  className="w-full sm:w-auto text-center rounded-xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-8 py-3.5 font-display text-sm font-semibold text-gray-700 dark:text-slate-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition duration-200"
                >
                  {t("seeHowItWorks")}
                </a>
              </div>

              {/* Trust/Metric Strip */}
              <div
                className="fade-in-up mt-12 pt-8 border-t border-gray-100 dark:border-slate-800/80 flex gap-8 justify-center lg:justify-start w-full"
                style={{ animationDelay: "0.3s" }}
              >
                <div>
                  <p className="text-2xl font-black text-orange-500">100%</p>
                  <p className="text-xs text-gray-400 dark:text-slate-500 font-medium">
                    {isBn ? "ফ্রি ও নির্ভুল হিসাব" : "Free & Accurate"}
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-black text-orange-500">12+</p>
                  <p className="text-xs text-gray-400 dark:text-slate-500 font-medium">
                    {isBn ? "স্মার্ট ফিচার" : "Smart Features"}
                  </p>
                </div>
                <div>
                  <p className="text-2xl font-black text-orange-500">Real-time</p>
                  <p className="text-xs text-gray-400 dark:text-slate-500 font-medium">
                    {isBn ? "পুশ নোটিফিকেশন" : "Push Notifications"}
                  </p>
                </div>
              </div>
            </div>

            {/* Right side Interactive Simulator Widget */}
            <div
              className="lg:col-span-5 fade-in-up w-full"
              style={{ animationDelay: "0.32s" }}
            >
              <MessSimulator isBn={isBn} />
            </div>
          </div>
        </section>

        {/* Feature Grid Section */}
        <section className="py-20 bg-white dark:bg-slate-950 border-b border-gray-100 dark:border-slate-800/80">
          <div className="mx-auto max-w-5xl px-6">
            <div className="text-center mb-16">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#FF6900] mb-2">
                {isBn ? "ফিচার সমূহ" : "Core Features"}
              </p>
              <h2 className="text-3xl font-black text-gray-900 dark:text-slate-50 tracking-tight">
                {isBn ? "ঝামেলাহীন মেস ম্যানেজমেন্টের অনন্য সমাধান" : "A cleaner, simpler way to run things"}
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-3">
              {[
                {
                  icon: "🍽️",
                  title: t("trackMealsTitle"),
                  copy: t("trackMealsDesc"),
                  badge: isBn ? "প্রতিদিনের" : "Daily"
                },
                {
                  icon: "🛒",
                  title: t("splitBillsTitle"),
                  copy: t("splitBillsDesc"),
                  badge: isBn ? "স্বয়ংক্রিয়" : "Automated"
                },
                {
                  icon: "💰",
                  title: t("seeWhoOwesTitle"),
                  copy: t("seeWhoOwesDesc"),
                  badge: isBn ? "রানিং ব্যালেন্স" : "Real-time"
                },
              ].map((f) => (
                <div
                  key={f.title}
                  className="group relative rounded-2xl border border-gray-100 dark:border-slate-850 bg-white dark:bg-slate-900 p-6 shadow-sm hover:shadow-md hover:border-orange-100 dark:hover:border-orange-900/40 transition-all duration-300"
                >
                  <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950/30 flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition-transform duration-300">
                    {f.icon}
                  </div>
                  <h3 className="font-display font-bold text-base text-gray-900 dark:text-slate-100 mb-1.5 flex items-center justify-between">
                    {f.title}
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-gray-50 dark:bg-slate-800 text-gray-400 dark:text-slate-500">
                      {f.badge}
                    </span>
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-slate-400 leading-relaxed">{f.copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works Section */}
        <section id="how-it-works" className="py-20 bg-gradient-to-br from-white via-[#FBFBF9] to-white dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
          <div className="mx-auto max-w-5xl px-6">
            <div className="text-center mb-16">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#FF6900] mb-2">
                {t("howItWorks")}
              </p>
              <h2 className="text-3xl font-black text-gray-900 dark:text-slate-50 tracking-tight">
                {isBn ? "মাত্র ৩টি ধাপে মেস হিসাব শুরু করুন" : "Set up your mess in 3 easy steps"}
              </h2>
            </div>

            <div className="grid gap-8 sm:grid-cols-3 relative">
              {[
                {
                  step: "01",
                  title: t("step1Title"),
                  copy: t("step1Desc"),
                  icon: "🔑",
                },
                {
                  step: "02",
                  title: t("step2Title"),
                  copy: t("step2Desc"),
                  icon: "⏰",
                },
                {
                  step: "03",
                  title: t("step3Title"),
                  copy: t("step3Desc"),
                  icon: "📈",
                },
              ].map((s, idx) => (
                <div key={s.step} className="flex flex-col items-center sm:items-start text-center sm:text-left relative group">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="font-display text-4xl font-black text-orange-500/20 group-hover:text-orange-500/40 transition-colors duration-300">
                      {s.step}
                    </span>
                    <span className="w-8 h-8 rounded-lg bg-orange-100/50 dark:bg-orange-950/30 flex items-center justify-center text-sm">
                      {s.icon}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-gray-900 dark:text-slate-100 mb-2">
                    {s.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-slate-400 leading-relaxed">{s.copy}</p>

                  {idx < 2 && (
                    <div className="hidden sm:block absolute top-5 -right-4 w-8 h-[2px] bg-gradient-to-r from-orange-200 to-transparent dark:from-orange-900" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>



        {/* Action Banner (CTA) */}
        <section className="py-16 mx-auto max-w-5xl px-6 mb-12">
          <div className="rounded-3xl bg-gradient-to-br from-orange-500 to-amber-500 p-8 sm:p-12 text-white text-center relative overflow-hidden shadow-lg shadow-orange-500/10">
            <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 bg-white/10 rounded-full blur-2xl animate-pulse" />
            <div className="pointer-events-none absolute -bottom-16 -left-16 w-48 h-48 bg-white/10 rounded-full blur-2xl" />

            <div className="relative max-w-md mx-auto">
              <h2 className="text-2xl sm:text-3xl font-black mb-3">
                {isBn ? "ঝামেলাহীন মেস শুরু হোক আজই" : "Start your paperless mess today"}
              </h2>
              <p className="text-orange-50 text-sm mb-8 leading-relaxed opacity-95">
                {isBn
                  ? "সব মেম্বারকে একসাথে আনুন, মিল আর বাজারের স্বচ্ছ হিসাব রাখুন সম্পূর্ণ বিনামূল্যে।"
                  : "Invite your members, log meals, track costs, and calculate balances automatically."}
              </p>
              <Link
                href="/signup"
                className="inline-block rounded-xl bg-white px-8 py-3.5 font-display text-sm font-bold text-orange-600 shadow-md hover:bg-orange-50 transition active:scale-95"
              >
                {isBn ? "ফ্রি রেজিস্ট্রেশন করুন" : "Sign Up For Free"}
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ইউজার লগইন রয়েছে, মেস সদস্যপদ চেক হচ্ছে
  if (checkingMess) {
    if (isKnownMessMember || hasMess === true) {
      return <HomeOverviewSkeleton showRice={showRiceSkeleton} />;
    }
    return <PageLoader text={lang === "en" ? "Loading EasyMess..." : "EasyMess লোড হচ্ছে..."} />;
  }

  // ================= State 2: Logged in, no mess yet ================= //
  if (!hasMess) {
    return (
      <div className="min-h-screen bg-[#F3F1EC] font-body">
        {fonts}
        <section className="flex min-h-screen items-center justify-center px-4 py-16">
          <div className="w-full max-w-3xl">
            <p className="fade-in-up text-center font-meta text-[11px] uppercase tracking-[0.3em] text-[#FF6900]">
              EasyMess
            </p>
            <h1
              className="fade-in-up font-display mt-3 text-center text-4xl font-bold text-[#16181D] sm:text-5xl"
              style={{ animationDelay: "0.06s" }}
            >
              {t("welcomeToEasyMess")}
            </h1>
            <p
              className="fade-in-up mt-4 text-center text-[#6b6f76]"
              style={{ animationDelay: "0.12s" }}
            >
              {t("createOrJoinDesc")}
            </p>

            <div
              className="fade-in-up mt-12 grid gap-6 md:grid-cols-2"
              style={{ animationDelay: "0.18s" }}
            >
              <Link
                href="/create-mess"
                className="mx-6 flex flex-col items-center justify-center gap-2 rounded-2xl bg-[#FF6900] p-8 text-center text-white shadow-lg shadow-orange-500/20 transition-all hover:-translate-y-1 hover:bg-[#e55f00] hover:shadow-orange-500/30 active:scale-95 sm:mx-0"
              >
                <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
                  {t("createMessButton")}
                </h2>
                <p className="mt-1 text-sm font-medium text-orange-50 opacity-90 md:text-base">
                  {t("startAndManageDesc")}
                </p>
              </Link>

              <Link
                href="/join-mess"
                className="mx-6 flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#E7E5E1] bg-white p-8 text-center shadow-lg transition-all hover:-translate-y-1 hover:shadow-orange-200/40 active:scale-95 sm:mx-0"
              >
                <h2 className="font-display text-xl font-bold text-[#16181D] sm:text-2xl">
                  {t("joinMessButton")}
                </h2>
                <p className="mt-1 text-sm text-[#6b6f76]">
                  {t("joinExistingDesc")}
                </p>
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  // মেস মেম্বার নিশ্চিত, তবে আজকের মিল ডাটা এখনো লোড হয়নি — স্কেলিটন দেখানো হবে
  if (mealsLoading && !todayMeals) {
    return <HomeOverviewSkeleton showRice={showRiceSkeleton} />;
  }

  // ================= State 3: Member of an existing mess — read-only overview ================= //
  const mealTypes = [
    { key: "breakfast", label: lang === "en" ? "Breakfast" : "সকাল" },
    { key: "lunch", label: lang === "en" ? "Lunch" : "দুপুর" },
    { key: "dinner", label: lang === "en" ? "Dinner" : "রাত" },
  ];

  return (
    <div className="min-h-screen bg-[#F3F1EC] dark:bg-slate-950 font-body">
      {fonts}
      <section className="mx-auto max-w-2xl px-4 pt-3 pb-8 sm:pt-6 sm:pb-12">
        <p className="font-meta text-[11px] uppercase tracking-[0.3em] text-[#FF6900]">
          EasyMess
        </p>

        {overviewLoading ? (
          <div className="mt-2 space-y-2 animate-pulse">
            <div className="h-9 w-48 rounded-lg bg-[#E7E5E1] dark:bg-slate-800" />
            <div className="h-4 w-60 rounded bg-[#E7E5E1] dark:bg-slate-800" />
          </div>
        ) : (
          <>
            <h1 className="font-display mt-1 text-2xl sm:text-3xl font-bold text-[#16181D] dark:text-white">
              {messInfo?.messName || (lang === "en" ? "Your mess" : "আপনার মেস")}
            </h1>
            <p className="mt-0.5 font-meta text-xs text-[#9a9691] dark:text-slate-400">
              {messInfo?.totalMembers ?? "—"} {t("members")} · {lang === "en" ? "managed by" : "পরিচালনায়"}{" "}
              <span className="font-semibold text-gray-700 dark:text-slate-300">{messInfo?.managerName || "—"}</span>
            </p>
          </>
        )}

        {/* This month's rate & bill — Clean Glass Cards over #F3F1EC */}
        <div className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
          <div className="relative overflow-hidden rounded-2xl bg-amber-50/80 dark:bg-amber-950/25 p-2.5 sm:p-4 text-center border border-amber-200/80 dark:border-amber-900/40 shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-300">
            <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/40 to-transparent pointer-events-none" />
            <p className="font-meta text-[9px] sm:text-[10px] uppercase tracking-wide text-amber-700 dark:text-amber-300 font-semibold truncate">
              {t("mealRate")}
            </p>
            <p className="font-display mt-0.5 text-sm min-[-375px]:text-base sm:text-xl font-black text-amber-950 dark:text-amber-100 flex items-center justify-center">
              {monthSummary ? `৳${monthSummary.mealRate}` : <span className="inline-block h-5 w-14 rounded-md bg-amber-200/80 dark:bg-amber-900/60 animate-pulse my-0.5" />}
            </p>
          </div>
          <div className="relative overflow-hidden rounded-2xl bg-orange-50/80 dark:bg-orange-950/25 p-2.5 sm:p-4 text-center border border-orange-200/80 dark:border-orange-900/40 shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-300">
            <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-orange-400/40 to-transparent pointer-events-none" />
            <p className="font-meta text-[9px] sm:text-[10px] uppercase tracking-wide text-orange-700 dark:text-orange-300 font-semibold truncate">
              {t("yourBill")}
            </p>
            <p className="font-display mt-0.5 text-sm min-[-375px]:text-base sm:text-xl font-black text-orange-950 dark:text-orange-100 flex items-center justify-center">
              {monthSummary ? `৳${monthSummary.bill}` : <span className="inline-block h-5 w-14 rounded-md bg-orange-200/80 dark:bg-orange-900/60 animate-pulse my-0.5" />}
            </p>
          </div>
          <div className={`relative overflow-hidden rounded-2xl p-2.5 sm:p-4 text-center border shadow-sm hover:shadow-md hover:scale-[1.02] transition-all duration-300 ${monthSummary?.status === "due"
              ? "bg-red-50/80 dark:bg-red-950/25 border-red-200/80 dark:border-red-900/40"
              : "bg-emerald-50/80 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-900/40"
            }`}>
            <div className="absolute top-0 inset-x-0 h-[1px] bg-gradient-to-r from-transparent via-white/50 to-transparent pointer-events-none" />
            <p className={`font-meta text-[9px] sm:text-[10px] uppercase tracking-wide font-semibold truncate ${monthSummary?.status === "due" ? "text-red-700 dark:text-red-300" : "text-emerald-700 dark:text-emerald-300"
              }`}>
              {monthSummary?.status === "due" ? t("youOwe") : t("advance")}
            </p>
            <p className={`font-display mt-0.5 text-sm min-[-375px]:text-base sm:text-xl font-black flex items-center justify-center ${monthSummary?.status === "due"
                ? "text-red-600 dark:text-red-400"
                : "text-emerald-950 dark:text-emerald-100"
              }`}>
              {monthSummary ? `৳${Math.abs(monthSummary.balance)}` : <span className="inline-block h-5 w-14 rounded-md bg-red-200/80 dark:bg-red-900/60 animate-pulse my-0.5" />}
            </p>
          </div>
        </div>

        <h2 className="font-display mt-4 text-lg sm:text-xl font-bold text-[#16181D] dark:text-white">
          {t("todaysMeals")}
        </h2>
        <p className="mt-0.5 font-meta text-xs text-[#9a9691] dark:text-slate-400">
          {new Date().toLocaleDateString(lang === "en" ? "en-US" : "bn-BD", {
            weekday: "long",
            month: "long",
            day: "numeric",
          })}
        </p>

        {mealsLoading ? (
          <>
            {/* 3 Meals Cards Skeleton */}
            <div className="mt-2.5 grid grid-cols-3 gap-2 sm:gap-3">
              {["BREAKFAST", "LUNCH", "DINNER"].map((type) => (
                <div
                  key={type}
                  className="rounded-2xl bg-white dark:bg-slate-900 p-2 sm:p-3 text-center shadow-[0_1px_3px_rgba(22,24,29,0.05)] ring-1 ring-[#EAE7E0] dark:ring-slate-800"
                >
                  <p className="font-meta text-[10px] uppercase tracking-wide text-[#9a9691] dark:text-slate-400 font-semibold">
                    {type}
                  </p>
                  {showRiceSkeleton ? (
                    <div className="mt-1.5 flex items-center justify-around">
                      <div className="flex-1 min-w-0">
                        <div className="h-5 sm:h-6 w-6 sm:w-7 mx-auto rounded-md bg-gray-200/90 dark:bg-slate-800 animate-pulse" />
                        <p className="font-meta text-[9px] text-[#9a9691] dark:text-slate-500 truncate mt-1">Meal</p>
                      </div>
                      <div className="h-7 w-[1px] bg-gray-200 dark:bg-slate-800 shrink-0 mx-1" />
                      <div className="flex-1 min-w-0">
                        <div className="h-5 sm:h-6 w-6 sm:w-7 mx-auto rounded-md bg-amber-300/70 dark:bg-amber-700/50 animate-pulse" />
                        <p className="font-meta text-[9px] text-amber-700/80 dark:text-amber-400 truncate mt-1 font-medium">Rice</p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2 space-y-1.5">
                      <div className="h-6 sm:h-7 w-8 mx-auto rounded-md bg-gray-200/90 dark:bg-slate-800 animate-pulse" />
                      <div className="h-2.5 w-14 mx-auto rounded bg-gray-200/70 dark:bg-slate-800/80 animate-pulse" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Member List Skeleton */}
            <div className="mt-3.5 rounded-2xl bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(22,24,29,0.05)] ring-1 ring-[#EAE7E0] dark:ring-slate-800 overflow-hidden">
              <div className={`flex items-center justify-between border-b border-[#E7E5E1] dark:border-slate-800 ${showRiceSkeleton ? "px-3.5 sm:px-5" : "px-5"} py-3 bg-gray-50/50 dark:bg-slate-800/40`}>
                <p className="font-meta text-[10px] uppercase tracking-wide text-[#9a9691] dark:text-slate-400 font-semibold">
                  {t("memberHeader")}
                </p>
                <div className={`flex ${showRiceSkeleton ? "gap-1.5 sm:gap-3" : "gap-4 sm:gap-6"} shrink-0`}>
                  {["B", "L", "D"].map((col) => (
                    <p key={col} className={`${showRiceSkeleton ? "w-11 sm:w-14" : "w-8"} text-center font-meta text-[10px] uppercase tracking-wide text-[#9a9691] dark:text-slate-400 font-semibold`}>
                      {col}
                    </p>
                  ))}
                </div>
              </div>

              {[
                { w: "w-28", m: true, dots: [true, true, true] },
                { w: "w-36", m: false, dots: [true, true, true] },
                { w: "w-32", m: false, dots: [false, false, false] },
                { w: "w-28", m: false, dots: [true, true, true] },
                { w: "w-30", m: false, dots: [true, true, true] },
              ].map((row, idx) => (
                <div
                  key={idx}
                  className={`flex items-center justify-between ${showRiceSkeleton ? "px-3.5 sm:px-5" : "px-5"} py-3 [&:not(:last-child)]:border-b [&:not(:last-child)]:border-[#F3F1EC] dark:[&:not(:last-child)]:border-slate-800/60`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <div className="h-8 w-8 rounded-full bg-gray-200/90 dark:bg-slate-800 shrink-0 animate-pulse" />
                    <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                      <div className={`h-4 ${row.w} rounded-md bg-gray-200/80 dark:bg-slate-800 animate-pulse`} />
                      {row.m && (
                        <span className="font-meta text-[9px] uppercase tracking-wide text-[#9a9691] dark:text-slate-500 font-bold">
                          {t("managerLabel")}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className={`flex ${showRiceSkeleton ? "gap-1.5 sm:gap-3" : "gap-4 sm:gap-6"} shrink-0`}>
                    {row.dots.map((isOn, dotIdx) =>
                      showRiceSkeleton ? (
                        <div
                          key={dotIdx}
                          className="w-11 sm:w-14 h-7 rounded-xl border border-[#EAE7E0] dark:border-slate-700/80 bg-[#FAF9F6] dark:bg-slate-800/60 px-1 sm:px-1.5 flex items-center justify-between"
                        >
                          <div className="flex-1 flex justify-center">
                            <span
                              className={`block h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full ${
                                isOn
                                  ? "bg-[#FF6900] shadow-xs shadow-orange-500/40 opacity-70 animate-pulse"
                                  : "bg-[#E2DFD9] dark:bg-slate-700"
                              }`}
                            />
                          </div>
                          <div className="h-3.5 w-[1px] bg-[#E5E2DC] dark:bg-slate-700/80 shrink-0" />
                          <div className="flex-1 flex justify-center">
                            <span
                              className={`block h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full ${
                                isOn
                                  ? "bg-emerald-500 shadow-xs shadow-emerald-500/40 opacity-70 animate-pulse"
                                  : "bg-[#E2DFD9] dark:bg-slate-700"
                              }`}
                            />
                          </div>
                        </div>
                      ) : (
                        <div key={dotIdx} className="w-8 flex items-center justify-center">
                          <span
                            className={`block h-3 w-3 rounded-full ${
                              isOn
                                ? "bg-[#FF6900] shadow-xs shadow-orange-500/40 opacity-70 animate-pulse"
                                : "bg-[#E7E5E1] dark:bg-slate-800"
                            }`}
                          />
                        </div>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : !todayMeals ? (
          <p className="mt-4 font-meta text-xs text-red-500">
            {mealError ? t("couldNotLoadMeals") : t("couldNotLoadMeals")}
          </p>
        ) : (
          (() => {
            const isRiceEnabled =
              mealSettings !== null
                ? mealSettings?.enableRiceManagement === true
                : todayMeals?.mealSettings?.enableRiceManagement === true;
            const riceUnitName = mealSettings?.riceUnitName || todayMeals?.mealSettings?.riceUnitName || (lang === "en" ? "Rice" : "চাল");

            return (
          <>
            {/* Meals Summary — Breakfast, Lunch, Dinner */}
            <div className="mt-2.5 grid grid-cols-3 gap-2 sm:gap-3">
              {mealTypes.map((m) => {
                const capKey = `${m.key.charAt(0).toUpperCase()}${m.key.slice(1)}`;
                const guestKey = `guest${capKey}`;
                const guestRiceKey = `${guestKey}Rice`;

                const totalMealCount = todayMeals.summary?.[m.key] ?? 0;
                const guestCountForType = todayMeals.members.reduce(
                  (sum, mem) => sum + (mem[guestKey] || 0),
                  0
                );
                const ownCountForType = Math.max(0, totalMealCount - guestCountForType);

                const guestRiceCountForType = todayMeals.members.reduce((sum, mem) => {
                  if (mem.riceCount === false) return sum;
                  const gRice = mem[guestRiceKey] !== undefined ? mem[guestRiceKey] : (mem[guestKey] || 0);
                  return sum + gRice;
                }, 0);

                const riceCountForType = todayMeals.summary?.[`rice${capKey}`] ??
                  todayMeals.members.reduce((sum, mem) => {
                    if (mem.riceCount === false) return sum;
                    const isRiceOn = mem[`${m.key}Rice`] !== undefined ? mem[`${m.key}Rice`] : mem[m.key];
                    const guestRiceCount = mem[guestRiceKey] !== undefined ? mem[guestRiceKey] : (mem[guestKey] || 0);
                    return sum + (isRiceOn ? 1 : 0) + guestRiceCount;
                  }, 0);
                const ownRiceCountForType = Math.max(0, riceCountForType - guestRiceCountForType);

                return (
                  <div
                    key={m.key}
                    className="rounded-2xl bg-white dark:bg-slate-900 p-2 sm:p-3 text-center shadow-[0_1px_3px_rgba(22,24,29,0.05)] ring-1 ring-[#EAE7E0] dark:ring-slate-800 hover:shadow-md hover:scale-[1.02] transition-all duration-300"
                  >
                    <p className="font-meta text-[10px] uppercase tracking-wide text-[#9a9691] dark:text-slate-400 font-semibold">
                      {m.label}
                    </p>

                    {isRiceEnabled ? (
                      <div className="mt-1 flex items-center justify-around">
                        {/* Meal count */}
                        <div className="flex-1 min-w-0">
                          <p className="font-display text-lg sm:text-2xl font-black text-[#16181D] dark:text-white leading-tight">
                            {totalMealCount}
                          </p>
                          <p className="font-meta text-[9px] text-[#9a9691] dark:text-slate-500 truncate mt-0.5">
                            {guestCountForType > 0 ? `${ownCountForType}+${guestCountForType}g` : (lang === "en" ? "Meal" : "মিল")}
                          </p>
                        </div>

                        {/* Divider line as indicated in screenshot */}
                        <div className="h-7 w-[1px] bg-gray-200 dark:bg-slate-800 shrink-0 mx-1" />

                        {/* Rice count */}
                        <div className="flex-1 min-w-0">
                          <p className="font-display text-lg sm:text-2xl font-black text-amber-600 dark:text-amber-400 leading-tight">
                            {riceCountForType}
                          </p>
                          <p className="font-meta text-[9px] text-amber-700/80 dark:text-amber-300/80 truncate mt-0.5 font-medium">
                            {guestRiceCountForType > 0 ? `${ownRiceCountForType}+${guestRiceCountForType}g` : riceUnitName}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="font-display mt-0.5 text-xl sm:text-2xl font-black text-[#16181D] dark:text-white">
                          {totalMealCount}
                        </p>
                        {guestCountForType > 0 ? (
                          <p className="font-meta text-[10px] text-amber-600 dark:text-amber-400 font-semibold mt-0.5">
                            ({ownCountForType} + {guestCountForType}g)
                          </p>
                        ) : (
                          <p className="font-meta text-[10px] text-[#9a9691] dark:text-slate-500">
                            {t("eatingOf")} {todayMeals.members.length}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Members Meal Status List Container */}
            <div className="mt-3.5 rounded-2xl bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(22,24,29,0.05)] ring-1 ring-[#EAE7E0] dark:ring-slate-800 overflow-hidden transition-all duration-300">
              {isRiceEnabled && (
                <div className="flex items-center justify-between border-b border-[#EFECE6] dark:border-slate-800/80 px-3.5 sm:px-5 py-2 bg-[#FAF8F5] dark:bg-slate-900/80 text-[10px] font-meta text-[#6b6f76] dark:text-slate-400">
                  <span className="font-semibold uppercase tracking-wider">
                    {isBn ? "প্রতি বেলার বক্স (মিল · চাল)" : "B / L / D Box (Meal · Rice)"}
                  </span>
                  <div className="flex items-center gap-3 font-semibold shrink-0">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#FF6900]" />
                      <span>{isBn ? "মিল (M)" : "Meal (M)"}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      <span>{isBn ? `${riceUnitName} (R)` : `${riceUnitName} (R)`}</span>
                    </span>
                  </div>
                </div>
              )}

              <div className={`flex items-center justify-between border-b border-[#E7E5E1] dark:border-slate-800 ${isRiceEnabled ? "px-3.5 sm:px-5 py-2.5" : "px-5 py-3"} bg-gray-50/50 dark:bg-slate-800/40`}>
                <p className="font-meta text-[10px] uppercase tracking-wide text-[#9a9691] dark:text-slate-400 font-semibold">
                  {t("memberHeader")}
                </p>
                <div className={`flex ${isRiceEnabled ? "gap-1.5 sm:gap-3" : "gap-4 sm:gap-6"} shrink-0`}>
                  {mealTypes.map((m) => (
                    <div
                      key={m.key}
                      className={`${isRiceEnabled ? "w-11 sm:w-14" : "w-8"} text-center flex flex-col items-center`}
                    >
                      <p className="font-meta text-[10px] uppercase tracking-wide text-[#9a9691] dark:text-slate-400 font-semibold leading-none">
                        {m.label.slice(0, 1)}
                      </p>
                      {isRiceEnabled && (
                        <div className="mt-1 flex items-center justify-between w-full px-1.5 sm:px-2 text-[8px] font-meta font-bold leading-none">
                          <span className="text-[#FF6900]">{isBn ? "মি" : "M"}</span>
                          <span className="text-emerald-600 dark:text-emerald-400">{isBn ? "চা" : "R"}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {todayMeals.members.map((member) => {
                const isMe = member.userId === session.user.id;
                const totalGuestForMember =
                  (member.guestBreakfast || 0) +
                  (member.guestLunch || 0) +
                  (member.guestDinner || 0);
                const totalGuestRiceForMember = isRiceEnabled
                  ? member.riceCount === false
                    ? 0
                    : (member.guestBreakfastRice !== undefined ? member.guestBreakfastRice : (member.guestBreakfast || 0)) +
                      (member.guestLunchRice !== undefined ? member.guestLunchRice : (member.guestLunch || 0)) +
                      (member.guestDinnerRice !== undefined ? member.guestDinnerRice : (member.guestDinner || 0))
                  : 0;

                return (
                  <div
                    key={member.userId}
                    className={`flex items-center justify-between ${isRiceEnabled ? "px-3.5 sm:px-5" : "px-5"} py-3 [&:not(:last-child)]:border-b [&:not(:last-child)]:border-[#F3F1EC] dark:[&:not(:last-child)]:border-slate-800/60 hover:bg-orange-50/30 dark:hover:bg-slate-800/30 transition-colors`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      {member.image ? (
                        <Image
                          width={48}
                          height={48}
                          src={getOptimizedImageUrl(member.image, { width: 96, height: 96 })}
                          alt={member.name}
                          unoptimized={typeof member.image === "string" && member.image.startsWith("http")}
                          className="h-8 w-8 shrink-0 rounded-full object-cover cursor-pointer hover:opacity-80 transition-opacity border border-gray-200 dark:border-slate-700"
                          onMouseEnter={() => preloadImage(member.image, { width: 400, height: 400 })}
                          onClick={() => setSelectedMember(member)}
                        />
                      ) : (
                        <span
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FF6900]/10 dark:bg-orange-950/40 font-meta text-xs font-bold text-[#FF6900] dark:text-orange-400 cursor-pointer hover:bg-[#FF6900]/20 transition-colors"
                          onClick={() => setSelectedMember(member)}
                        >
                          {member.name?.charAt(0) || "?"}
                        </span>
                      )}
                      <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                        <span className="text-sm font-semibold text-[#16181D] dark:text-slate-100 truncate">
                          {isMe ? t("youLabel") : member.name}
                        </span>
                        {member.role === "manager" && (
                          <span className="font-meta text-[9px] uppercase tracking-wide text-[#9a9691] dark:text-slate-400 font-bold">
                            {t("managerLabel")}
                          </span>
                        )}
                        {totalGuestForMember > 0 && (
                          <span className="font-meta text-[10px] px-1.5 py-0.2 rounded-full font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-900/50">
                            +{totalGuestForMember} Guest
                          </span>
                        )}
                        {isRiceEnabled && totalGuestRiceForMember > 0 && totalGuestRiceForMember !== totalGuestForMember && (
                          <span className="font-meta text-[10px] px-1.5 py-0.2 rounded-full font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-900/50">
                            +{totalGuestRiceForMember} {isBn ? "গেস্ট চাল" : "Rice Guest"}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className={`flex ${isRiceEnabled ? "gap-1.5 sm:gap-3" : "gap-4 sm:gap-6"} shrink-0`}>
                      {mealTypes.map((m) => {
                        const isOpen = isDeadlineActive(m.key);
                        const isMealOn = !!member[m.key];
                        const capKey = `${m.key.charAt(0).toUpperCase()}${m.key.slice(1)}`;
                        const guestKey = `guest${capKey}`;
                        const guestRiceKey = `${guestKey}Rice`;
                        const guestCountForMeal = member[guestKey] || 0;
                        const isRiceOn =
                          member.riceCount === false
                            ? false
                            : member[`${m.key}Rice`] !== undefined
                            ? !!member[`${m.key}Rice`]
                            : isMealOn;
                        const guestRiceCountForMeal =
                          member.riceCount === false
                            ? 0
                            : member[guestRiceKey] !== undefined
                            ? member[guestRiceKey]
                            : guestCountForMeal;

                        if (isRiceEnabled) {
                          return (
                            <div
                              key={m.key}
                              className="w-11 sm:w-14 h-7 rounded-xl border border-[#EAE7E0] dark:border-slate-700/80 bg-[#FAF9F6] dark:bg-slate-800/60 px-1 sm:px-1.5 flex items-center justify-between relative"
                            >
                              {/* Meal Dot */}
                              <div className="relative flex items-center justify-center flex-1">
                                <span
                                  className={`block h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full transition-all duration-300 ${
                                    isMealOn
                                      ? isOpen
                                        ? "bg-[#FF6900] shadow-sm shadow-orange-500/50 scale-110 ring-2 ring-orange-400/40"
                                        : "bg-[#FF6900] shadow-sm shadow-orange-500/40 scale-105 opacity-90"
                                      : guestCountForMeal > 0
                                        ? "bg-amber-500/30 border border-amber-500"
                                        : "bg-[#E2DFD9] dark:bg-slate-700"
                                  }`}
                                  style={
                                    isMealOn && isOpen
                                      ? { animation: "pulse 3.5s cubic-bezier(0.4, 0, 0.6, 1) infinite" }
                                      : undefined
                                  }
                                  title={`${isMe ? t("youLabel") : member.name} — ${m.label} (${isBn ? "মিল" : "Meal"}): ${
                                    isMealOn ? "ON" : "OFF"
                                  }${guestCountForMeal > 0 ? ` (+${guestCountForMeal} Guest)` : ""}`}
                                />
                                {guestCountForMeal > 0 && (
                                  <span
                                    className="absolute -top-2.5 -left-1.5 text-[8px] font-black text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950 px-1 rounded-full border border-amber-300 dark:border-amber-800 leading-none py-0.5 shadow-2xs"
                                    title={`${guestCountForMeal} Guest ${m.label} Meal(s)`}
                                  >
                                    +{guestCountForMeal}
                                  </span>
                                )}
                              </div>

                              <div className="h-3.5 w-[1px] bg-[#E5E2DC] dark:bg-slate-700/80 shrink-0" />

                              {/* Rice Dot */}
                              <div className="relative flex items-center justify-center flex-1">
                                <span
                                  className={`block h-2.5 w-2.5 sm:h-3 sm:w-3 rounded-full transition-all duration-300 ${
                                    isRiceOn
                                      ? isOpen
                                        ? "bg-emerald-500 shadow-sm shadow-emerald-500/50 scale-110 ring-2 ring-emerald-400/40"
                                        : "bg-emerald-500 shadow-sm shadow-emerald-500/40 scale-105 opacity-90"
                                      : guestRiceCountForMeal > 0
                                        ? "bg-emerald-500/25 border border-emerald-500"
                                        : "bg-[#E2DFD9] dark:bg-slate-700"
                                  }`}
                                  style={
                                    isRiceOn && isOpen
                                      ? { animation: "pulse 3.5s cubic-bezier(0.4, 0, 0.6, 1) infinite" }
                                      : undefined
                                  }
                                  title={`${isMe ? t("youLabel") : member.name} — ${m.label} (${riceUnitName}): ${
                                    isRiceOn ? "ON" : "OFF"
                                  }${guestRiceCountForMeal > 0 ? ` (+${guestRiceCountForMeal} Guest)` : ""}`}
                                />
                                {guestRiceCountForMeal > 0 && (
                                  <span
                                    className="absolute -top-2.5 -right-1.5 text-[8px] font-black text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950 px-1 rounded-full border border-emerald-300 dark:border-emerald-800 leading-none py-0.5 shadow-2xs"
                                    title={`${guestRiceCountForMeal} Guest ${m.label} ${riceUnitName}`}
                                  >
                                    +{guestRiceCountForMeal}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div key={m.key} className="w-8 flex items-center justify-center relative">
                            <span
                              className={`block h-3 w-3 rounded-full transition-all duration-300 ${isMealOn
                                  ? isOpen
                                    ? "bg-[#FF6900] shadow-sm shadow-orange-500/50 scale-110 ring-2 ring-orange-400/40"
                                    : "bg-[#FF6900] shadow-sm shadow-orange-500/40 scale-110 opacity-90"
                                  : guestCountForMeal > 0
                                    ? "bg-amber-500/30 border border-amber-500"
                                    : "bg-[#E7E5E1] dark:bg-slate-700"
                                }`}
                              style={
                                isMealOn && isOpen
                                  ? { animation: "pulse 3.5s cubic-bezier(0.4, 0, 0.6, 1) infinite" }
                                  : undefined
                              }
                              title={`${isMe ? t("youLabel") : member.name} — ${m.label
                                }: ${isMealOn ? "Own Meal ON" : "Own Meal OFF"}${guestCountForMeal > 0 ? ` (+${guestCountForMeal} Guest)` : ""
                                }`}
                            />
                            {guestCountForMeal > 0 && (
                              <span
                                className="absolute -top-2 -right-1 text-[9px] font-black text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-950 px-1 rounded-full border border-amber-300 dark:border-amber-800 leading-none py-0.5 shadow-2xs"
                                title={`${guestCountForMeal} Guest ${m.label} Meal(s)`}
                              >
                                +{guestCountForMeal}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="mt-4 font-meta text-[11px] text-[#9a9691] dark:text-slate-500">
              {t("viewOnlyDesc")}
            </p>
          </>
            );
          })()
        )}
      </section>

      {/* Enlarged Member Profile Detail Modal */}
      {selectedMember && (
        <MemberProfileModal
          member={selectedMember}
          onClose={() => setSelectedMember(null)}
          isBn={isBn}
        />
      )}
    </div>
  );
}

function MemberProfileModal({ member, onClose, isBn }) {
  const [whatsapp, setWhatsapp] = useState(member.whatsappNumber || null);
  const [loading, setLoading] = useState(!member.whatsappNumber);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (member.whatsappNumber) return;
    let ignore = false;
    fetch(`/api/user/whatsapp?userId=${member.userId}`)
      .then((res) => res.json())
      .then((data) => {
        if (!ignore && data.whatsappNumber) {
          setWhatsapp(data.whatsappNumber);
        }
      })
      .catch(() => { })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, [member.userId, member.whatsappNumber]);

  const handleCopyNumber = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!whatsapp) return;
    navigator.clipboard.writeText(whatsapp);
    setCopied(true);
    toast.success(isBn ? "নাম্বার কপি করা হয়েছে!" : "Phone number copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      className="fixed inset-0 bg-black/60 z-[70] flex items-center justify-center p-4 pb-20 md:pb-4 backdrop-blur-sm transition-all duration-300"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full shadow-2xl flex flex-col items-center text-center relative border border-gray-100 dark:border-slate-800 transform transition-all duration-300 scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-slate-200 text-xl font-bold transition-colors cursor-pointer"
          onClick={onClose}
          aria-label="Close modal"
        >
          ✕
        </button>

        {member.image ? (
          <Image
            src={getOptimizedImageUrl(member.image, { width: 400, height: 400 })}
            alt={member.name}
            width={192}
            height={192}
            unoptimized={typeof member.image === "string" && member.image.startsWith("http")}
            sizes="(max-width: 640px) 150px, (max-width: 1024px) 300px, 400px"
            className="w-48 h-48 rounded-2xl object-cover mb-4 shadow-lg border border-gray-100 dark:border-slate-800"
          />
        ) : (
          <div className="w-48 h-48 rounded-2xl bg-orange-50 dark:bg-slate-850 flex items-center justify-center mb-4 border border-orange-100 dark:border-slate-800">
            <span className="text-5xl font-bold text-orange-500">
              {member.name?.charAt(0) || "?"}
            </span>
          </div>
        )}

        <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 mb-1">
          {member.name}
        </h3>
        {member.role && (
          <span className="px-3 py-1 rounded-full bg-orange-50 dark:bg-slate-800 text-orange-600 dark:text-orange-400 font-semibold text-xs capitalize mt-1 mb-2">
            {member.role}
          </span>
        )}

        {/* WhatsApp & Contact Section */}
        <div className="w-full mt-3 pt-3 border-t border-gray-100 dark:border-slate-800">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-3 text-xs text-slate-400 font-meta">
              <div className="h-4 w-4 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
              <span>{isBn ? "যোগাযোগ তথ্য লোড হচ্ছে..." : "Loading contact..."}</span>
            </div>
          ) : whatsapp ? (
            <div className="space-y-2 w-full animate-in fade-in duration-200">
              {/* WhatsApp direct chat link */}
              <a
                href={`https://wa.me/${whatsapp.replace(/[^\d]/g, "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] px-4 py-3 text-sm font-bold text-white shadow-lg shadow-[#25D366]/25 transition hover:shadow-[#25D366]/35 active:scale-[0.98] cursor-pointer"
              >
                <svg className="h-5 w-5 fill-current shrink-0" viewBox="0 0 24 24">
                  <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0012.04 2zm.01 1.67c4.54 0 8.24 3.7 8.24 8.24 0 2.2-.86 4.27-2.42 5.82a8.19 8.19 0 01-5.82 2.41c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.19 8.19 0 01-1.25-4.37c0-4.54 3.7-8.24 8.24-8.24zm4.52 11.64c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.02-1.24-.75-.67-1.25-1.49-1.4-1.74-.14-.25-.02-.39.11-.51.11-.11.25-.29.38-.44.13-.15.17-.25.25-.42.08-.17.04-.32-.02-.45-.06-.13-.56-1.35-.77-1.85-.2-.49-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.13.17 1.77 2.7 4.29 3.79.6.26 1.07.41 1.44.53.6.19 1.15.16 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.11-.23-.17-.48-.3z" />
                </svg>
                <span>WhatsApp Chat</span>
              </a>

              {/* Call button & Copy button */}
              <div className="flex gap-2 w-full">
                <a
                  href={`tel:${whatsapp}`}
                  className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/60 py-2.5 text-xs font-semibold text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition"
                  title={isBn ? "সরাসরি কল করুন" : "Direct Call"}
                >
                  <span>📞 {whatsapp}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyNumber}
                  className="px-3.5 rounded-xl border border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/60 hover:bg-gray-100 dark:hover:bg-slate-800 transition text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
                  title={isBn ? "নাম্বার কপি করুন" : "Copy number"}
                >
                  {copied ? "✓" : "📋"}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400 dark:text-slate-500 font-meta py-2">
              {isBn ? "WhatsApp নাম্বার যুক্ত নেই" : "WhatsApp number not added"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}