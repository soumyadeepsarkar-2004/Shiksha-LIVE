"use client";

interface GoogleSignInButtonProps {
  redirectTo?: string;
  referralCode?: string;
  label?: string;
}

export default function GoogleSignInButton({
  redirectTo = "",
  referralCode = "",
  label = "Continue with Google",
}: GoogleSignInButtonProps) {
  const qs = new URLSearchParams();
  if (redirectTo) qs.set("redirect", redirectTo);
  if (referralCode) qs.set("ref", referralCode);
  const query = qs.toString();
  const href = query ? `/api/auth/google?${query}` : "/api/auth/google";

  return (
    <a
      href={href}
      className="w-full flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-full bg-white hover:bg-[#FAFBF8] border border-[#E6E8E0] hover:border-[#084036]/35 text-xs font-headline font-semibold text-[#084036] transition shadow-sm focus:outline-none focus:ring-2 focus:ring-[#8EF3B8]"
    >
      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.08.72-2.45 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.03v3.14C3.04 21.15 7.21 24 12 24z"
        />
        <path
          fill="#FBBC05"
          d="M5.03 14.02c-.25-.72-.39-1.49-.39-2.29s.14-1.57.39-2.29V6.3H1.03C.37 7.62 0 9.11 0 11.73s.37 4.11 1.03 5.43l4-3.14z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.04 2.85 1.03 6.87l4 3.14c.98-2.94 3.73-5.26 6.97-5.26z"
        />
      </svg>
      <span>{label}</span>
    </a>
  );
}
