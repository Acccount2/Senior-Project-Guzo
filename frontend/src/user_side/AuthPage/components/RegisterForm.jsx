import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Eye, EyeOff, Mail, Lock, User, Phone, Globe, MapPin } from "lucide-react";
import { useAuth } from "../../../shared/context/AuthContext";
import { useNavigate } from "react-router-dom";

// Small static list of nationalities used to populate the nationality dropdown.
const NATIONALITIES = [
  "Afghan","Albanian","Algerian","American","Andorran","Angolan","Antiguan and Barbudan","Argentine",
  "Armenian","Australian","Austrian","Azerbaijani","Bahamian","Bahraini","Bangladeshi","Barbadian",
  "Belarusian","Belgian","Belizean","Beninese","Bhutanese","Bolivian","Bosnian and Herzegovinian",
  "Botswanan","Brazilian","Bruneian","Bulgarian","Burkinabé","Burmese","Burundian","Cabo Verdean",
  "Cambodian","Cameroonian","Canadian","Central African","Chadian","Chilean","Chinese","Colombian",
  "Comoran","Congolese (Congo)","Congolese (DRC)","Costa Rican","Croatian","Cuban","Cypriot","Czech",
  "Danish","Djiboutian","Dominican","Dominican (Dominican Republic)","Dutch","East Timorese","Ecuadorean",
  "Egyptian","Emirati","English","Equatorial Guinean","Eritrean","Estonian","Eswatini","Ethiopian",
  "Fijian","Finnish","French","Gabonese","Gambian","Georgian","German","Ghanaian","Greek","Grenadian",
  "Guatemalan","Guinean","Bissau-Guinean","Guyanese","Haitian","Honduran","Hungarian","Icelander",
  "Indian","Indonesian","Iranian","Iraqi","Irish","Israeli","Italian","Ivorian","Jamaican","Japanese",
  "Jordanian","Kazakhstani","Kenyan","Kiribati","Kuwaiti","Kyrgyz","Laotian","Latvian","Lebanese",
  "Liberian","Libyan","Liechtensteiner","Lithuanian","Luxembourgish","Malagasy","Malawian","Malaysian",
  "Maldivian","Malian","Maltese","Marshallese","Mauritanian","Mauritian","Mexican","Micronesian",
  "Moldovan","Monégasque","Mongolian","Montenegrin","Moroccan","Mozambican","Namibian","Nauruan",
  "Nepalese","New Zealander","Nicaraguan","Nigerien","Nigerian","North Korean","North Macedonian",
  "Norwegian","Omani","Pakistani","Palauan","Panamanian","Papua New Guinean","Paraguayan","Peruvian",
  "Filipino","Polish","Portuguese","Qatari","Romanian","Russian","Rwandan","Saint Kitts and Nevis",
  "Saint Lucian","Saint Vincentian","Samoan","San Marinese","São Toméan","Saudi","Scottish","Senegalese",
  "Serbian","Seychellois","Sierra Leonean","Singaporean","Slovak","Slovenian","Solomon Islander",
  "Somali","South African","South Korean","South Sudanese","Spanish","Sri Lankan","Sudanese","Surinamese",
  "Swedish","Swiss","Syrian","Taiwanese","Tajik","Tanzanian","Thai","Togolese","Tongan","Trinidadian",
  "Tunisian","Turkish","Turkmen","Tuvaluan","Ugandan","Ukrainian","Uruguayan","Uzbek","Vanuatuan",
  "Venezuelan","Vietnamese","Yemeni","Zambian","Zimbabwean"
];

// Pairs each nationality with a calling code. An array of pairs avoids duplicate key warnings.
const COUNTRY_CODE_BY_NATIONALITY_ENTRIES = [
  ["Afghan", "+93"],
  ["Albanian", "+355"],
  ["Algerian", "+213"],
  ["American", "+1"],
  ["Andorran", "+376"],
  ["Angolan", "+244"],
  ["Antiguan and Barbudan", "+1"],
  ["Azerbaijani", "+994"],
  ["Argentine", "+54"],
  ["Armenian", "+374"],
  ["Australian", "+61"],
  ["Scottish", "+44"],
  ["Irish", "+353"],
  ["French", "+33"],
  ["German", "+49"],
  ["Italian", "+39"],
  ["Spanish", "+34"],
  ["Portuguese", "+351"],
  ["Dutch", "+31"],
  ["Belgian", "+32"],
  ["Swiss", "+41"],
  ["Austrian", "+43"],
  ["Swedish", "+46"],
  ["Norwegian", "+47"],
  ["Danish", "+45"],
  ["Finnish", "+358"],
  ["Russian", "+7"],
  ["Ukrainian", "+380"],
  ["Polish", "+48"],
  ["Czech", "+420"],
  ["Slovak", "+421"],
  ["Hungarian", "+36"],
  ["Romanian", "+40"],
  ["Greek", "+30"],
  ["Turkish", "+90"],
  ["Israeli", "+972"],
  ["Egyptian", "+20"],
  ["Nigerian", "+234"],
  ["Kenyan", "+254"],
  ["South African", "+27"],
  ["Moroccan", "+212"],
  ["Tunisian", "+216"],
  ["Ghanaian", "+233"],
  ["Ugandan", "+256"],
  ["Rwandan", "+250"],
  ["Tanzanian", "+255"],
  ["Sudanese", "+249"],
  ["Saudi", "+966"],
  ["Emirati", "+971"],
  ["Qatari", "+974"],
  ["Omani", "+968"],
  ["Bahraini", "+973"],
  ["Kuwaiti", "+965"],
  ["Indian", "+91"],
  ["Pakistani", "+92"],
  ["Bangladeshi", "+880"],
  ["Sri Lankan", "+94"],
  ["Chinese", "+86"],
  ["Japanese", "+81"],
  ["South Korean", "+82"],
  ["North Korean", "+850"],
  ["Thai", "+66"],
  ["Vietnamese", "+84"],
  ["Malaysian", "+60"],
  ["Indonesian", "+62"],
  ["Filipino", "+63"],
  ["Singaporean", "+65"],
  ["New Zealander", "+64"],
  ["Iranian", "+98"],
  ["Iraqi", "+964"],
  ["Jordanian", "+962"],
  ["Lebanese", "+961"],
  ["Syrian", "+963"],
  ["Yemeni", "+967"],
  ["Chilean", "+56"],
  ["Colombian", "+57"],
  ["Peruvian", "+51"],
  ["Venezuelan", "+58"],
  ["Bolivian", "+591"],
  ["Paraguayan", "+595"],
  ["Uruguayan", "+598"],
  ["Cuban", "+53"],
  ["Haitian", "+509"],
  ["Dominican", "+1"],
  ["Dominican (Dominican Republic)", "+1"],
  ["Belarusian", "+375"],
  ["Belizean", "+501"],
  ["Beninese", "+229"],
  ["Bhutanese", "+975"],
  ["Bosnian and Herzegovinian", "+387"],
  ["Botswanan", "+267"],
  ["Brazilian", "+55"],
  ["Bruneian", "+673"],
  ["Bulgarian", "+359"],
  ["Burkinabé", "+226"],
  ["Burmese", "+95"],
  ["Burundian", "+257"],
  ["Cabo Verdean", "+238"],
  ["Cambodian", "+855"],
  ["Cameroonian", "+237"],
  ["Canadian", "+1"],
  ["Central African", "+236"],
  ["Chadian", "+235"],
  ["Comoran", "+269"],
  ["Congolese (Congo)", "+242"],
  ["Congolese (DRC)", "+243"],
  ["Costa Rican", "+506"],
  ["Croatian", "+385"],
  ["Cypriot", "+357"],
  ["Djiboutian", "+253"],
  ["East Timorese", "+670"],
  ["Ecuadorean", "+593"],
  ["English", "+44"],
  ["Equatorial Guinean", "+240"],
  ["Eritrean", "+291"],
  ["Estonian", "+372"],
  ["Eswatini", "+268"],
  ["Ethiopian", "+251"],
  ["Fijian", "+679"],
  ["Gabonese", "+241"],
  ["Gambian", "+220"],
  ["Georgian", "+995"],
  ["Grenadian", "+1"],
  ["Guatemalan", "+502"],
  ["Guinean", "+224"],
  ["Bissau-Guinean", "+245"],
  ["Guyanese", "+592"],
  ["Honduran", "+504"],
  ["Icelander", "+354"],
  ["Ivorian", "+225"],
  ["Jamaican", "+1"],
  ["Kazakhstani", "+7"],
  ["Kiribati", "+686"],
  ["Kyrgyz", "+996"],
  ["Laotian", "+856"],
  ["Latvian", "+371"],
  ["Liberian", "+231"],
  ["Libyan", "+218"],
  ["Liechtensteiner", "+423"],
  ["Lithuanian", "+370"],
  ["Luxembourgish", "+352"],
  ["Malagasy", "+261"],
  ["Malawian", "+265"],
  ["Maldivian", "+960"],
  ["Malian", "+223"],
  ["Maltese", "+356"],
  ["Marshallese", "+692"],
  ["Mauritanian", "+222"],
  ["Mauritian", "+230"],
  ["Mexican", "+52"],
  ["Micronesian", "+691"],
  ["Moldovan", "+373"],
  ["Monégasque", "+377"],
  ["Mongolian", "+976"],
  ["Montenegrin", "+382"],
  ["Mozambican", "+258"],
  ["Namibian", "+264"],
  ["Nauruan", "+674"],
  ["Nepalese", "+977"],
  ["Nicaraguan", "+505"],
  ["Nigerien", "+227"],
  ["North Macedonian", "+389"],
  ["Palauan", "+680"],
  ["Panamanian", "+507"],
  ["Papua New Guinean", "+675"],
  ["Polish", "+48"],
  ["Portuguese", "+351"],
  ["Romanian", "+40"],
  ["Saint Kitts and Nevis", "+1"],
  ["Saint Lucian", "+1"],
  ["Saint Vincentian", "+1"],
  ["Samoan", "+685"],
  ["San Marinese", "+378"],
  ["São Toméan", "+239"],
  ["Senegalese", "+221"],
  ["Serbian", "+381"],
  ["Seychellois", "+248"],
  ["Sierra Leonean", "+232"],
  ["Slovak", "+421"],
  ["Slovenian", "+386"],
  ["Solomon Islander", "+677"],
  ["Somali", "+252"],
  ["South Sudanese", "+211"],
  ["Surinamese", "+597"],
  ["Taiwanese", "+886"],
  ["Tajik", "+992"],
  ["Tanzanian", "+255"],
  ["Togolese", "+228"],
  ["Tongan", "+676"],
  ["Trinidadian", "+1"],
  ["Turkmen", "+993"],
  ["Tuvaluan", "+688"],
  ["Uzbek", "+998"],
  ["Vanuatuan", "+678"],
  ["Zambian", "+260"],
  ["Zimbabwean", "+263"],
  ["Bahamian", "+1"]
];
const COUNTRY_CODE_BY_NATIONALITY = Object.fromEntries(COUNTRY_CODE_BY_NATIONALITY_ENTRIES);

const schema = yup.object({
  firstName: yup
    .string()
    .transform((v) => (typeof v === "string" ? v.trim() : v))
    .required("First name is required")
    .min(2, "First name is too short")
    .max(50, "First name too long")
    .matches(/^[\p{L}][\p{L} .'-]*$/u, "Only letters and basic punctuation are allowed"),
  lastName: yup
    .string()
    .transform((v) => (typeof v === "string" ? v.trim() : v))
    .required("Last name is required")
    .min(2, "Last name is too short")
    .max(50, "Last name too long")
    .matches(/^[\p{L}][\p{L} .'-]*$/u, "Only letters and basic punctuation are allowed"),
  email: yup
    .string()
    .transform((v) => (typeof v === "string" ? v.trim() : v))
    .email("Enter a valid email address")
    .required("Email is required"),
  password: yup
    .string()
    .required("Password is required")
    .min(8, "At least 8 characters")
    .matches(/[a-z]/, "Include at least one lowercase letter")
    .matches(/[A-Z]/, "Include at least one uppercase letter")
    .matches(/[0-9]/, "Include at least one number")
    .matches(/[^A-Za-z0-9]/, "Include at least one symbol"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], "Passwords must match")
    .required("Please confirm your password"),
  phone: yup
    .string()
    .transform((v) => (v ? v.trim() : v))
    .optional()
    .test("valid-phone", "Enter a valid phone number", (val) => {
      if (!val) return true;
      // Accepts E.164 or common local formats that use spaces, dashes or parentheses.
      const cleaned = val.replace(/[\s()-]/g, "");
      return /^\+?[0-9]{7,15}$/.test(cleaned);
    })
    .max(20, "Phone number too long"),
  nationality: yup
    .string()
    .transform((v) => (v ? v.trim() : v))
    .optional()
    .max(60, "Nationality is too long")
    .matches(/^$|^[\p{L}][\p{L} .'-]*$/u, "Only letters and spaces are allowed"),
  terms: yup
    .boolean()
    .oneOf([true], "You must accept the Terms of Service and Privacy Policy"),
});

// Registration form. Collects account details, submits them for a temp user and then shows a verification step.
export const RegisterForm = ({ onSwitchToLogin }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // State for the two step flow where a temp user id is confirmed with an emailed code.
  const [verificationStep, setVerificationStep] = useState(false);
  const [code, setCode] = useState("");
  const [verificationError, setVerificationError] = useState("");
  const [tempUserId, setTempUserId] = useState(null);
  const [submitError, setSubmitError] = useState("");

  const { register: registerAccount, verifyCode } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm({
    resolver: yupResolver(schema),
    mode: "onBlur",
    reValidateMode: "onChange",
    criteriaMode: "firstError",
  });

  const nationalityValue = watch("nationality");

  // Keeps the phone field prefixed with the calling code that matches the chosen nationality.
  useEffect(() => {
    if (!nationalityValue) return;
    const code = COUNTRY_CODE_BY_NATIONALITY[nationalityValue];
    if (!code) return;
    const current = (watch("phone") || "").trim();
    // When the field is empty just insert the calling code.
    if (!current) {
      setValue("phone", `${code} `.trim(), { shouldValidate: true, shouldDirty: true });
      return;
    }
    // When the value already starts with a plus, swap the old code for the new one.
    if (current.startsWith("+")) {
      const rest = current.replace(/^\+\d+\s*/, "");
      setValue("phone", `${code} ${rest}`.trim(), { shouldValidate: true, shouldDirty: true });
      return;
    }
    // Otherwise the value is local so prepend the calling code.
    setValue("phone", `${code} ${current}`.trim(), { shouldValidate: true, shouldDirty: true });
  }, [nationalityValue]);

  // Sends the account details to the temp registration endpoint and moves to the verification step.
  const onSubmit = async (data) => {
    setIsLoading(true);
    setSubmitError("");
    try {
      const { confirmPassword, terms, ...userData } = data;
      const { tempUserId: newTempUserId } = await registerAccount(userData);
      setTempUserId(newTempUserId);
      setVerificationStep(true);
    } catch (error) {
      setSubmitError(error.response?.data?.message || "Signup failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Confirms the emailed code against the temp user id, which signs the user in.
  const handleVerifyCode = async () => {
    setIsLoading(true);
    setVerificationError("");
    try {
      const { redirectTo } = await verifyCode({ tempUserId, code });
      navigate(redirectTo || "/profile");
    } catch (error) {
      setVerificationError(error.response?.data?.message || "Wrong verification code");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex pt-18 md:pt-16">
      {/* Decorative hero image column shown only on large screens. */}
      <div className="hidden lg:block lg:flex-1 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-500/20 to-teal-600/20 z-10" />
        <img
          src="/ethiopia.jpg"
          alt="Ethiopian landscape"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="text-center text-white p-8">
            <h3 className="text-4xl font-bold mb-4">Join Our Community</h3>
            <p className="text-xl opacity-90">Start your journey through Ethiopia's wonders</p>
          </div>
        </div>
      </div>

      {/* Form column. Shows the signup form first and the verification step afterwards. */}
      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 py-10 sm:py-14 bg-white">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-gradient-to-r from-primary-500 to-teal-600 p-3 rounded-2xl">
                <MapPin className="w-8 h-8 text-white" />
              </div>
            </div>
            <h2 className="text-3xl font-bold text-neutral-900 mb-2">Create your account</h2>
            <p className="text-neutral-600">Join thousands exploring Ethiopia</p>
          </div>

          {!verificationStep ? (
            <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium text-neutral-700 mb-2">
                    First Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-neutral-400" />
                    </div>
                    <input
                      {...register("firstName")}
                      type="text"
                      autoComplete="given-name"
                      className={`block w-full pl-10 pr-3 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 ${
                        errors.firstName ? "border-danger-500 focus:ring-danger-500" : "border-neutral-300 focus:ring-primary-500 focus:border-transparent"
                      }`}
                      placeholder="First name"
                    />
                  </div>
                  {errors.firstName && (
                    <p className="mt-1 text-sm text-danger-600">{errors.firstName.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium text-neutral-700 mb-2">
                    Last Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-neutral-400" />
                    </div>
                    <input
                      {...register("lastName")}
                      type="text"
                      autoComplete="family-name"
                      className={`block w-full pl-10 pr-3 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 ${
                        errors.lastName ? "border-danger-500 focus:ring-danger-500" : "border-neutral-300 focus:ring-primary-500 focus:border-transparent"
                      }`}
                      placeholder="Last name"
                    />
                  </div>
                  {errors.lastName && (
                    <p className="mt-1 text-sm text-danger-600">{errors.lastName.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-2">
                  Email address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-neutral-400" />
                  </div>
                  <input
                    {...register("email")}
                    type="email"
                    autoComplete="email"
                    className={`block w-full pl-10 pr-3 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 ${
                      errors.email ? "border-danger-500 focus:ring-danger-500" : "border-neutral-300 focus:ring-primary-500 focus:border-transparent"
                    }`}
                    placeholder="Enter your email"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-sm text-danger-600">{errors.email.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-neutral-700 mb-2">
                    Phone (Optional)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-neutral-400" />
                    </div>
                    <input
                      {...register("phone")}
                      type="tel"
                      inputMode="tel"
                      className={`block w-full pl-10 pr-3 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 ${
                        errors.phone ? "border-danger-500 focus:ring-danger-500" : "border-neutral-300 focus:ring-primary-500 focus:border-transparent"
                      }`}
                      placeholder="Phone number"
                    />
                  </div>
                  {errors.phone && (
                    <p className="mt-1 text-sm text-danger-600">{errors.phone.message}</p>
                  )}
                  {!errors.phone && nationalityValue && COUNTRY_CODE_BY_NATIONALITY[nationalityValue] && (
                    <p className="mt-1 text-xs text-neutral-500">Country code: {COUNTRY_CODE_BY_NATIONALITY[nationalityValue]}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="nationality" className="block text-sm font-medium text-neutral-700 mb-2">
                    Nationality (Optional)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Globe className="h-5 w-5 text-neutral-400" />
                    </div>
                    <select
                      {...register("nationality")}
                      autoComplete="country-name"
                      className={`block w-full pl-10 pr-3 py-3 border bg-white rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 ${
                        errors.nationality ? "border-danger-500 focus:ring-danger-500" : "border-neutral-300 focus:ring-primary-500 focus:border-transparent"
                      }`}
                      defaultValue=""
                    >
                      <option value="" disabled>Select nationality</option>
                      {NATIONALITIES.map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </div>
                  {errors.nationality && (
                    <p className="mt-1 text-sm text-danger-600">{errors.nationality.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-neutral-700 mb-2">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-neutral-400" />
                  </div>
                  <input
                    {...register("password")}
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    className={`block w-full pl-10 pr-10 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 ${
                      errors.password ? "border-danger-500 focus:ring-danger-500" : "border-neutral-300 focus:ring-primary-500 focus:border-transparent"
                    }`}
                    placeholder="Create a password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-neutral-400 hover:text-neutral-600" />
                    ) : (
                      <Eye className="h-5 w-5 text-neutral-400 hover:text-neutral-600" />
                    )}
                  </button>
                </div>
                {errors.password ? (
                  <p className="mt-1 text-sm text-danger-600">{errors.password.message}</p>
                ) : (
                  <p className="mt-1 text-xs text-neutral-500">Use 8+ chars with upper, lower, number, and symbol.</p>
                )}
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-neutral-700 mb-2">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-neutral-400" />
                  </div>
                  <input
                    {...register("confirmPassword")}
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    className={`block w-full pl-10 pr-10 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all duration-200 ${
                      errors.confirmPassword ? "border-danger-500 focus:ring-danger-500" : "border-neutral-300 focus:ring-primary-500 focus:border-transparent"
                    }`}
                    placeholder="Confirm your password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-5 w-5 text-neutral-400 hover:text-neutral-600" />
                    ) : (
                      <Eye className="h-5 w-5 text-neutral-400 hover:text-neutral-600" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-sm text-danger-600">{errors.confirmPassword.message}</p>
                )}
              </div>

              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="terms"
                    type="checkbox"
                    {...register("terms")}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-neutral-300 rounded"
                  />
                </div>
                <label htmlFor="terms" className="ml-2 block text-sm text-neutral-700">
                  I agree to the{" "}
                  <a href="/terms" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:text-primary-500 font-medium">
                    Terms of Service
                  </a>{" "}
                  and{" "}
                  <a href="/privacy" target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:text-primary-500 font-medium">
                    Privacy Policy
                  </a>
                </label>
              </div>
              {errors.terms && (
                <p className="mt-1 text-sm text-danger-600">{errors.terms.message}</p>
              )}

              {submitError && (
                <p className="text-sm text-danger-600 text-center">{submitError}</p>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-xl text-white bg-gradient-to-r from-primary-500 to-teal-600 hover:from-primary-600 hover:to-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Create account"
                )}
              </button>

              <div className="text-center">
                <p className="text-sm text-neutral-600">
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={onSwitchToLogin}
                    className="font-medium text-primary-600 hover:text-primary-500 transition-colors"
                  >
                    Sign in
                  </button>
                </p>
              </div>
            </form>
          ) : (

            // Second step where the user types the code sent to their email.
            <div className="mt-4">
              <label className="block text-sm font-medium text-neutral-700 mb-2">Enter Verification Code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="block w-full px-3 py-3 border rounded-xl focus:ring-2 focus:ring-primary-500"
              />
              {verificationError && <p className="text-danger-600 mt-1 text-sm">{verificationError}</p>}
              <button
                onClick={handleVerifyCode}
                disabled={isLoading}
                className="mt-2 w-full bg-primary-500 text-white py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Verify"
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
