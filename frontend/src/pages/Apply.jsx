import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  CheckCircle2,
  Loader2,
  Upload,
  X,
  User,
  Home as HomeIcon,
  Info,
  GraduationCap,
  MessageCircle,
  LogIn,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { motion } from "framer-motion";

export default function Apply() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [checkingAdmission, setCheckingAdmission] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [admissionPeriods, setAdmissionPeriods] = useState([]);
  const [settings, setSettings] = useState({});
  const [uploading, setUploading] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [kasError, setKasError] = useState("");
  const [checkingKAS, setCheckingKAS] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [isKASEligible, setIsKASEligible] = useState(false);
  const [formData, setFormData] = useState({
    school: "",
    title: "",
    surname: "",
    other_names: "",
    picture_url: "",
    email: "",
    phone: "",
    address_line: "",
    city: "",
    region: "",
    country: "",
    born_again_status: "",
    church_established_status: "",
    church_name: "",
    occupation_type: "",
    profession: "",
    why_applying: "",
    agreed_to_terms: false,
  });

  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    checkUserAndAdmission();
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const checkMobile = () => {
    setIsMobile(window.innerWidth < 768);
  };

  const checkUserAndAdmission = async () => {
    try {
      const user = await base44.auth.me();
      setCurrentUser(user);

      // Check if user already has an application
      const apps = await base44.entities.Application.filter({
        email: user.email,
      });
      if (apps.length > 0) {
        navigate(createPageUrl("ApplicationStatus"));
        return;
      }

      // Pre-fill email for logged-in users
      setFormData((prev) => ({
        ...prev,
        email: user.email,
        surname: user.full_name?.split(" ")[0] || "",
        other_names: user.full_name?.split(" ").slice(1).join(" ") || "",
      }));
      setCheckingAuth(false);
      await checkAdmissionStatus();
    } catch (error) {
      // User not logged in - show modal
      setShowAuthModal(true);
      setCheckingAuth(false);
      await checkAdmissionStatus();
    }
  };

  const handleProceedToLogin = () => {
    base44.auth.redirectToLogin(createPageUrl("Apply"));
  };

  const handleCancelAndGoHome = () => {
    navigate(createPageUrl("Home"));
  };

  const checkICDSCompletionAndPrepopulate = async () => {
    if (!currentUser) return false;

    // Check if user's current program is ICDS and status is completed
    const hasCompletedICDS =
      currentUser.school === "ICDS" &&
      currentUser.program_status === "completed";

    if (!hasCompletedICDS) {
      return false;
    }

    // Fetch their previous ICDS application to verify it exists
    const icdsApps = await base44.entities.Application.filter({
      email: currentUser.email,
      school: "ICDS",
    });

    if (icdsApps.length > 0) {
      // Just set school to KAS, don't prepopulate other fields
      setFormData((prev) => ({ ...prev, school: "KAS" }));
      setIsKASEligible(true);
    } else {
      setFormData((prev) => ({ ...prev, school: "KAS" }));
    }

    return true;
  };

  const checkAdmissionStatus = async () => {
    // Use public route to get active batches (doesn't require authentication)
    let batches = [];
    try {
      if (base44.auth.isAuthenticated()) {
        // If authenticated, try to get all batches (protected route)
        batches = await base44.entities.Batch.list();
      } else {
        // If not authenticated, use public route
        batches = await base44.entities.Batch.getActive();
      }
    } catch (error) {
      // Fallback to public route if protected route fails
      try {
        batches = await base44.entities.Batch.getActive();
      } catch (fallbackError) {
        console.error("Failed to fetch batches:", fallbackError);
        batches = [];
      }
    }

    const now = new Date();

    // Convert batches to admission periods format
    const periods = batches.map((batch) => {
      const openDate = batch.admission_open_date
        ? new Date(batch.admission_open_date)
        : null;
      const closeDate = batch.admission_close_date
        ? new Date(batch.admission_close_date)
        : null;

      let status = "upcoming";
      if (openDate && closeDate) {
        if (now >= openDate && now <= closeDate) {
          status = "open";
        } else if (now > closeDate) {
          status = "closed";
        }
      }

      return {
        school: batch.school,
        status: status,
        opening_date: batch.admission_open_date,
        closing_date: batch.admission_close_date,
      };
    });

    setAdmissionPeriods(periods);

    const siteSettings = await base44.entities.SiteSettings.list();
    const settingsObj = {};
    siteSettings.forEach((s) => {
      settingsObj[s.setting_key] = s.setting_value;
    });
    setSettings(settingsObj);
    setCheckingAdmission(false);
  };

  const handleChange = async (field, value) => {
    // Check if user is selecting KAS
    if (field === "school" && value === "KAS") {
      setCheckingKAS(true);
      setKasError("");
      setIsKASEligible(false);

      // Check ICDS completion (function will set formData.school if eligible)
      const isEligible = await checkICDSCompletionAndPrepopulate();

      setCheckingKAS(false);

      if (!isEligible) {
        setKasError(
          "Sorry, you will have to complete ICDS before applying for KAS."
        );
      }

      return;
    }

    if (field === "school" && value !== "KAS") {
      setKasError("");
      setIsKASEligible(false);
    }

    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    handleChange("picture_url", file_url);
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate required fields
    const requiredFields = [
      { field: "picture_url", label: "Profile Picture" },
      { field: "school", label: "Programme Selection" },
      { field: "title", label: "Title" },
      { field: "surname", label: "Surname" },
      { field: "other_names", label: "Other Names" },
      { field: "email", label: "Email Address" },
      { field: "phone", label: "Phone Number" },
      { field: "city", label: "City" },
      { field: "country", label: "Country" },
      { field: "born_again_status", label: "Born Again Status" },
      {
        field: "church_established_status",
        label: "Church Establishment Status",
      },
      { field: "occupation_type", label: "Occupation Type" },
      { field: "why_applying", label: "Why Applying" },
      { field: "agreed_to_terms", label: "Terms Agreement" },
    ];

    if (needsChurchName) {
      requiredFields.push({
        field: "church_name",
        label: "Church/Ministry Name",
      });
    }
    if (formData.occupation_type === "Worker") {
      requiredFields.push({ field: "profession", label: "Profession" });
    }

    const missingFields = requiredFields.filter(
      ({ field }) => !formData[field]
    );

    if (missingFields.length > 0) {
      alert(
        `⚠️ Please fill in all required fields:\n\n${missingFields
          .map(({ label }) => `• ${label}`)
          .join("\n")}`
      );
      return;
    }

    setLoading(true);

    const user = await base44.auth.me();

    await base44.entities.Application.create({
      ...formData,
      status: "pending",
      user_id: user.id,
    });

    navigate(createPageUrl("ApplicationStatus"));
  };

  const getSchoolStatus = (school) => {
    const period = admissionPeriods.find((p) => p.school === school);
    return period?.status === "open";
  };

  const needsChurchName =
    formData.church_established_status === "Yes and very committed" ||
    formData.church_established_status === "Yes but not committed";

  if (checkingAuth || checkingAdmission) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const openAdmissions = admissionPeriods.filter((p) => p.status === "open");

  if (openAdmissions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="flex items-center justify-center py-12 px-4">
          <Card className="max-w-2xl w-full shadow-2xl">
            <CardContent className="pt-12 pb-12 text-center">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <X className="w-8 h-8 text-amber-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800 mb-4">
                Admission Currently Closed
              </h2>
              <p className="text-slate-600 mb-6">
                We're not currently accepting applications. Please check back
                later or visit our home page to see when the next admission
                period opens.
              </p>
              <Link to={createPageUrl("Home")}>
                <Button className="bg-blue-900 hover:bg-blue-800">
                  Back to Home
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "home", label: "Home", icon: HomeIcon, link: createPageUrl("Home") },
    { id: "about", label: "About", icon: Info, link: createPageUrl("Home") },
    {
      id: "programs",
      label: "Programs",
      icon: GraduationCap,
      link: createPageUrl("Home"),
    },
    {
      id: "contact",
      label: "Contact",
      icon: MessageCircle,
      link: createPageUrl("Home"),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Authentication Required Modal */}
      <Dialog open={showAuthModal} onOpenChange={() => {}}>
        <DialogContent
          className="max-w-md"
          onInteractOutside={(e) => e.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle className="text-center text-2xl flex items-center justify-center gap-2">
              <LogIn className="w-6 h-6 text-blue-900" />
              Account Required
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 py-4">
            <div className="text-center">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <User className="w-10 h-10 text-blue-900" />
              </div>
              <p className="text-slate-700 text-lg mb-2">
                You need to create an account or sign in to submit your
                application.
              </p>
              <p className="text-sm text-slate-600">
                This helps us keep track of your application status and
                communicate with you effectively.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <Button
                onClick={handleProceedToLogin}
                className="w-full bg-blue-900 hover:bg-blue-800 py-6 text-lg"
              >
                <LogIn className="w-5 h-5 mr-2" />
                Proceed to Login / Sign Up
              </Button>
              <Button
                onClick={handleCancelAndGoHome}
                variant="outline"
                className="w-full py-6 text-lg"
              >
                <HomeIcon className="w-5 h-5 mr-2" />
                Return to Home
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Application Form */}
      <div
        className={`py-8 md:py-12 px-4 pb-24 transition-all duration-300 ${
          showAuthModal ? "blur-sm pointer-events-none" : ""
        }`}
      >
        <div className="max-w-4xl mx-auto">
          {/* Paper-like Card */}
          <Card
            className="shadow-2xl bg-white border-0"
            style={{
              backgroundImage:
                "linear-gradient(to bottom, #ffffff 0%, #fefefe 100%)",
              boxShadow:
                "0 20px 60px rgba(0,0,0,0.15), 0 0 0 1px rgba(0,0,0,0.05)",
            }}
          >
            <CardContent className="p-6 md:p-12">
              {/* Form Header */}
              <div className="text-center mb-8 pb-6 border-b-2 border-blue-900">
                <h1 className="text-3xl md:text-4xl font-bold text-blue-900 mb-2">
                  APPLICATION FORM
                </h1>
                <p className="text-slate-600">
                  {settings.site_name || "FGM Academy"}
                </p>
                <p className="text-sm text-slate-500 mt-2">
                  All fields marked with * are required
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Picture Upload */}
                {!isKASEligible && (
                  <div className="flex flex-col items-center mb-8 pb-6 border-b border-slate-200">
                    <Label className="text-center mb-4 text-lg font-semibold">
                      Profile Picture *
                    </Label>
                    <div className="relative">
                      {formData.picture_url ? (
                        <div className="relative">
                          <img
                            src={formData.picture_url}
                            alt="Profile"
                            className="w-32 h-32 rounded-full object-cover border-4 border-blue-900"
                          />
                          <button
                            type="button"
                            onClick={() => handleChange("picture_url", "")}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <label className="cursor-pointer">
                          <div className="w-32 h-32 rounded-full bg-slate-100 border-4 border-dashed border-slate-300 flex flex-col items-center justify-center hover:border-blue-900 transition-colors">
                            {uploading ? (
                              <Loader2 className="w-8 h-8 text-blue-900 animate-spin" />
                            ) : (
                              <>
                                <Upload className="w-8 h-8 text-slate-400 mb-2" />
                                <span className="text-xs text-slate-500">
                                  Upload Photo
                                </span>
                              </>
                            )}
                          </div>
                          <Input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            disabled={uploading}
                            className="hidden"
                            required
                          />
                        </label>
                      )}
                    </div>
                    {!formData.picture_url && (
                      <Alert className="bg-red-50 border-red-200 mt-4">
                        <AlertDescription className="text-red-700 font-medium">
                          ⚠️ Please upload your profile picture to continue
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                )}

                {/* School Selection */}
                <div className="space-y-2">
                  <Label htmlFor="school">Select Programme *</Label>
                  <Select
                    value={formData.school}
                    onValueChange={(value) => handleChange("school", value)}
                    required
                  >
                    <SelectTrigger className="border-2">
                      <SelectValue placeholder="Choose a programme" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem
                        value="ICDS"
                        disabled={!getSchoolStatus("ICDS")}
                      >
                        ICDS - Icon of Christ Discipleship School{" "}
                        {!getSchoolStatus("ICDS") && "(Closed)"}
                      </SelectItem>
                      <SelectItem
                        value="KAS"
                        disabled={!getSchoolStatus("KAS")}
                      >
                        KAS - Kingdom Ambassadors School{" "}
                        {!getSchoolStatus("KAS") && "(Closed)"}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {checkingKAS && (
                    <Alert className="bg-blue-50 border-blue-200 mt-2">
                      <AlertDescription className="text-blue-700 font-medium flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Checking eligibility...
                      </AlertDescription>
                    </Alert>
                  )}
                  {kasError && !checkingKAS && (
                    <Alert className="bg-red-50 border-red-200 mt-2">
                      <AlertDescription className="text-red-700 font-medium">
                        ⚠️ {kasError}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>

                {/* KAS Eligible Notice */}
                {isKASEligible && (
                  <Alert className="bg-green-50 border-green-200">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <AlertDescription className="text-green-800 font-medium">
                      ✓ You're eligible for KAS! Your information from ICDS will
                      be used. Please review and accept the terms below to
                      complete your application.
                    </AlertDescription>
                  </Alert>
                )}

                {/* Personal Information Section */}
                {!isKASEligible && (
                  <div className="pt-4 border-t-2 border-slate-200">
                    <h3 className="font-bold text-lg text-blue-900 mb-4">
                      PERSONAL INFORMATION
                    </h3>

                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                      <div className="space-y-2">
                        <Label htmlFor="title">Title *</Label>
                        <Select
                          value={formData.title}
                          onValueChange={(value) =>
                            handleChange("title", value)
                          }
                          required
                        >
                          <SelectTrigger className="border-2">
                            <SelectValue placeholder="Select title" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Mr.">Mr.</SelectItem>
                            <SelectItem value="Mrs.">Mrs.</SelectItem>
                            <SelectItem value="Ms.">Ms.</SelectItem>
                            <SelectItem value="Dr.">Dr.</SelectItem>
                            <SelectItem value="Prof.">Prof.</SelectItem>
                            <SelectItem value="Rev.">Rev.</SelectItem>
                            <SelectItem value="Ps.">Ps.</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="surname">Surname *</Label>
                        <Input
                          id="surname"
                          value={formData.surname}
                          onChange={(e) =>
                            handleChange("surname", e.target.value)
                          }
                          placeholder="Enter surname"
                          className="border-2"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="other_names">Other Names *</Label>
                        <Input
                          id="other_names"
                          value={formData.other_names}
                          onChange={(e) =>
                            handleChange("other_names", e.target.value)
                          }
                          placeholder="Enter other names"
                          className="border-2"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) =>
                            handleChange("email", e.target.value)
                          }
                          placeholder="your@email.com"
                          className="border-2"
                          disabled
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) =>
                            handleChange("phone", e.target.value)
                          }
                          placeholder="+234 XXX XXX XXXX"
                          className="border-2"
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Address Section */}
                {!isKASEligible && (
                  <div className="pt-4 border-t-2 border-slate-200">
                    <h3 className="font-bold text-lg text-blue-900 mb-4">
                      ADDRESS
                    </h3>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="address_line">Street Address</Label>
                        <Input
                          id="address_line"
                          value={formData.address_line}
                          onChange={(e) =>
                            handleChange("address_line", e.target.value)
                          }
                          placeholder="House number and street name"
                          className="border-2"
                        />
                      </div>
                      <div className="grid md:grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="city">City *</Label>
                          <Input
                            id="city"
                            value={formData.city}
                            onChange={(e) =>
                              handleChange("city", e.target.value)
                            }
                            placeholder="City"
                            className="border-2"
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="region">Region/State</Label>
                          <Input
                            id="region"
                            value={formData.region}
                            onChange={(e) =>
                              handleChange("region", e.target.value)
                            }
                            placeholder="Region or State"
                            className="border-2"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="country">Country *</Label>
                          <Input
                            id="country"
                            value={formData.country}
                            onChange={(e) =>
                              handleChange("country", e.target.value)
                            }
                            placeholder="Country"
                            className="border-2"
                            required
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Spiritual Information Section */}
                {!isKASEligible && (
                  <div className="pt-4 border-t-2 border-slate-200">
                    <h3 className="font-bold text-lg text-blue-900 mb-4">
                      SPIRITUAL INFORMATION
                    </h3>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="born_again_status">
                          Are you born again? *
                        </Label>
                        <Select
                          value={formData.born_again_status}
                          onValueChange={(value) =>
                            handleChange("born_again_status", value)
                          }
                          required
                        >
                          <SelectTrigger className="border-2">
                            <SelectValue placeholder="Select your status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Yes and Filled with the Holy Ghost">
                              Yes and Filled with the Holy Ghost
                            </SelectItem>
                            <SelectItem value="Yes but not filled with the Holy Ghost">
                              Yes but not filled with the Holy Ghost
                            </SelectItem>
                            <SelectItem value="Not Yet">Not Yet</SelectItem>
                            <SelectItem value="I don't understand Born Again">
                              I don't understand Born Again
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="church_established_status">
                          Are you established in any Ministry or Church? *
                        </Label>
                        <Select
                          value={formData.church_established_status}
                          onValueChange={(value) =>
                            handleChange("church_established_status", value)
                          }
                          required
                        >
                          <SelectTrigger className="border-2">
                            <SelectValue placeholder="Select your status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Yes and very committed">
                              Yes and very committed
                            </SelectItem>
                            <SelectItem value="Yes but not committed">
                              Yes but not committed
                            </SelectItem>
                            <SelectItem value="Not Yet">Not Yet</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {needsChurchName && (
                        <div className="space-y-2">
                          <Label htmlFor="church_name">
                            Name of Ministry/Church *
                          </Label>
                          <Input
                            id="church_name"
                            value={formData.church_name}
                            onChange={(e) =>
                              handleChange("church_name", e.target.value)
                            }
                            placeholder="Enter church or ministry name"
                            className="border-2"
                            required
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Occupation Section */}
                {!isKASEligible && (
                  <div className="pt-4 border-t-2 border-slate-200">
                    <h3 className="font-bold text-lg text-blue-900 mb-4">
                      OCCUPATION
                    </h3>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="occupation_type">Occupation *</Label>
                        <Select
                          value={formData.occupation_type}
                          onValueChange={(value) =>
                            handleChange("occupation_type", value)
                          }
                          required
                        >
                          <SelectTrigger className="border-2">
                            <SelectValue placeholder="Select occupation type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Student">Student</SelectItem>
                            <SelectItem value="Worker">Worker</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {formData.occupation_type === "Worker" && (
                        <div className="space-y-2">
                          <Label htmlFor="profession">
                            Profession/Field of Work *
                          </Label>
                          <Input
                            id="profession"
                            value={formData.profession}
                            onChange={(e) =>
                              handleChange("profession", e.target.value)
                            }
                            placeholder="e.g., Engineer, Teacher, Business Owner"
                            className="border-2"
                            required
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Why Applying */}
                {!isKASEligible && (
                  <div className="pt-4 border-t-2 border-slate-200">
                    <div className="space-y-2">
                      <Label htmlFor="why_applying">
                        Why are you applying to FGM Academy? *
                      </Label>
                      <Textarea
                        id="why_applying"
                        value={formData.why_applying}
                        onChange={(e) =>
                          handleChange("why_applying", e.target.value)
                        }
                        placeholder="Share your motivation for joining..."
                        rows={5}
                        className="border-2"
                        required
                      />
                    </div>
                  </div>
                )}

                {/* Terms and Conditions */}
                <div className="pt-4 border-t-2 border-slate-200">
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-6">
                    <h3 className="font-bold text-lg text-blue-900 mb-3">
                      Program Terms & Conditions
                    </h3>
                    <div className="space-y-3 text-slate-700 mb-4">
                      <p className="flex items-start gap-2">
                        <CheckCircle2 className="w-5 h-5 text-blue-900 flex-shrink-0 mt-0.5" />
                        <span>
                          This is a{" "}
                          <strong>
                            6-week onsite discipleship training program
                          </strong>{" "}
                          that runs from Monday to Saturday each week.
                        </span>
                      </p>
                      <p className="flex items-start gap-2">
                        <CheckCircle2 className="w-5 h-5 text-blue-900 flex-shrink-0 mt-0.5" />
                        <span>
                          The academy{" "}
                          <strong>
                            does not provide accommodation or feeding
                          </strong>
                          . Participants are responsible for arranging their own
                          lodging and meals.
                        </span>
                      </p>
                      <p className="flex items-start gap-2">
                        <CheckCircle2 className="w-5 h-5 text-blue-900 flex-shrink-0 mt-0.5" />
                        <span>
                          Full commitment and attendance are required throughout
                          the entire training period.
                        </span>
                      </p>
                    </div>

                    <div className="flex items-start gap-3 bg-white rounded-lg p-4 border-2 border-blue-900">
                      <input
                        type="checkbox"
                        id="agreed_to_terms"
                        checked={formData.agreed_to_terms}
                        onChange={(e) =>
                          handleChange("agreed_to_terms", e.target.checked)
                        }
                        className="w-5 h-5 text-blue-900 rounded border-2 border-slate-300 focus:ring-2 focus:ring-blue-900 mt-0.5 cursor-pointer"
                        required
                      />
                      <label
                        htmlFor="agreed_to_terms"
                        className="text-sm text-slate-700 cursor-pointer"
                      >
                        I have read and understood the program requirements. I
                        agree to the 6-week onsite training schedule and
                        understand that accommodation and feeding are not
                        provided. I am willing and committed to fully
                        participate in this discipleship program. *
                      </label>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-6 border-t-2 border-blue-900">
                  <Button
                    type="submit"
                    disabled={loading || !formData.agreed_to_terms}
                    className="w-full bg-gradient-to-r from-blue-900 to-blue-700 hover:from-blue-800 hover:to-blue-600 text-lg py-6 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                        Submitting Application...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-5 h-5 mr-2" />
                        Submit Application
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Mobile Bottom Navigation - Only show on mobile */}
      {isMobile && !showAuthModal && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-2xl z-50 md:hidden">
          <div className="grid grid-cols-4">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <Link
                  key={tab.id}
                  to={tab.link}
                  className="flex flex-col items-center justify-center py-3 text-slate-400 hover:text-blue-900 transition-colors"
                >
                  <Icon className="w-6 h-6 mb-1" />
                  <span className="text-xs font-medium">{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
