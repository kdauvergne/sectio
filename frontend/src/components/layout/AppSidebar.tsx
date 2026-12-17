import { useQuery } from "@tanstack/react-query";
import {
  ChevronRight,
  ChevronsUpDown,
  FolderKanban,
  LogOut,
  Settings,
  UserCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { recupererProjets } from "@/api/projets";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useIsMobile } from "@/hooks/use-mobile";

import { useAuth } from "@/contexts/AuthContext";
import {
  enregistrerSidebarProjetsOuverts,
  lireSidebarProjetsOuverts,
} from "@/lib/projets";

type Utilisateur = {
  nom: string;
  prenom: string;
  titre: string;
  avatar: string;
};

const user: Utilisateur = {
  nom: "Dubois",
  prenom: "Philippe",
  titre: "Ingénieur structure",
  avatar: "https://github.com/shadcn.png",
};

export function AppSidebar() {
  const isMobile = useIsMobile();
  const { pathname } = useLocation();
  const { utilisateur, seDeconnecter } = useAuth();
  const [projetsOuverts, setProjetsOuverts] = useState(
    lireSidebarProjetsOuverts,
  );

  function changerProjetsOuverts(ouverts: boolean) {
    setProjetsOuverts(ouverts);
    enregistrerSidebarProjetsOuverts(ouverts);
  }

  useEffect(() => {
    if (pathname.startsWith("/projets/")) {
      setProjetsOuverts(false);
      enregistrerSidebarProjetsOuverts(false);
    }
  }, [pathname]);

  const { data: projets } = useQuery({
    queryKey: ["projets"],
    queryFn: recupererProjets,
  });

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link to="/projets">
                <div className="flex aspect-square size-7 items-center justify-center rounded-md bg-secondary">
                  <span className="size-2.25 rounded-[2px] bg-primary" />
                </div>

                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="marque truncate">Sectio</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <div className="mx-2 h-px bg-sidebar-border" />

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <Collapsible
                asChild
                open={projetsOuverts}
                onOpenChange={changerProjetsOuverts}
              >
                <SidebarMenuItem>
                  <SidebarMenuButton
                    tooltip="Projets"
                    isActive={pathname === "/projets"}
                    asChild
                  >
                    <Link
                      to="/projets"
                      aria-expanded={projetsOuverts}
                      onClick={() => changerProjetsOuverts(!projetsOuverts)}
                    >
                      <FolderKanban />
                      <span>Projets</span>
                    </Link>
                  </SidebarMenuButton>

                  {projets && projets.length > 0 && (
                    <>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuAction
                          aria-label="Afficher ou masquer les projets"
                          className="data-[state=open]:rotate-90"
                        >
                          <ChevronRight />
                        </SidebarMenuAction>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {projets.map((projet) => (
                            <SidebarMenuSubItem key={projet.id}>
                              <SidebarMenuSubButton
                                asChild
                                isActive={pathname === `/projets/${projet.id}`}
                              >
                                <Link
                                  to={`/projets/${projet.id}`}
                                  title={projet.nom}
                                >
                                  <span>{projet.nom}</span>
                                </Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </>
                  )}
                </SidebarMenuItem>
              </Collapsible>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
                  size="lg"
                >
                  <Avatar className="h-8 w-8 rounded-lg">
                    <AvatarImage
                      src={user.avatar}
                      alt={`{$utilisateur?.first_name} {utilisateur?.last_name}`}
                    />
                    <AvatarFallback>PD</AvatarFallback>
                  </Avatar>

                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">
                      {utilisateur?.first_name} {utilisateur?.last_name}
                    </span>

                    <span className="truncate text-xs">{user.titre}</span>
                  </div>

                  <ChevronsUpDown className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className="w-(--anchor-width) min-w-45 rounded-lg p-2"
                side={isMobile ? "bottom" : "top"}
                sideOffset={8}
              >
                <DropdownMenuLabel className="font-normal">
                  <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <Avatar className="h-8 w-8 rounded-lg">
                      <AvatarImage
                        src={user.avatar}
                        alt={`${user.prenom} ${user.nom}`}
                      />
                      <AvatarFallback className="rounded-lg">PD</AvatarFallback>
                    </Avatar>

                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-medium">
                        {utilisateur?.first_name} {utilisateur?.last_name}
                      </span>
                    </div>
                  </div>
                </DropdownMenuLabel>

                <DropdownMenuGroup>
                  <DropdownMenuItem>
                    <UserCircle />
                    Compte
                  </DropdownMenuItem>

                  <DropdownMenuItem>
                    <Settings />
                    Paramètres
                  </DropdownMenuItem>
                </DropdownMenuGroup>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={() => seDeconnecter()}
                  variant="destructive"
                >
                  <LogOut />
                  Se déconnecter
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
