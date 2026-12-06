import { Check, Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { type Language, useTranslation } from "@/i18n"

const LANGUAGES: { value: Language; label: string }[] = [
  { value: "zh", label: "中文" },
  { value: "en", label: "English" },
]

function LanguageMenuItems() {
  const { language, setLanguage } = useTranslation()

  return (
    <>
      {LANGUAGES.map(({ value, label }) => (
        <DropdownMenuItem
          key={value}
          data-testid={`language-${value}`}
          onClick={() => setLanguage(value)}
        >
          <Check
            className={`mr-2 h-4 w-4 ${language === value ? "opacity-100" : "opacity-0"}`}
          />
          {label}
        </DropdownMenuItem>
      ))}
    </>
  )
}

function currentLanguageLabel(language: Language) {
  return language === "zh" ? "中文" : "English"
}

/** Language dropdown used on the authentication pages. */
export function LanguageSwitcher() {
  const { language, t } = useTranslation()

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          data-testid="language-button"
          aria-label={t("common.language")}
        >
          <Globe className="h-4 w-4" />
          <span>{currentLanguageLabel(language)}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <LanguageMenuItems />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** Language dropdown used in the application sidebar. */
export function SidebarLanguageSwitcher() {
  const { language, t } = useTranslation()
  const { isMobile } = useSidebar()

  return (
    <SidebarMenuItem>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton
            tooltip={t("common.language")}
            data-testid="language-button"
          >
            <Globe className="size-4 text-muted-foreground" />
            <span>{currentLanguageLabel(language)}</span>
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side={isMobile ? "top" : "right"}
          align="end"
          className="w-(--radix-dropdown-menu-trigger-width) min-w-56"
        >
          <LanguageMenuItems />
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  )
}
