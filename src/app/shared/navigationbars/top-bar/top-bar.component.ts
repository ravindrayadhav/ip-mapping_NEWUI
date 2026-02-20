import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Output, HostListener } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { MATERIAL_IMPORTS } from '../../material/material.imports';

interface MenuItem {
  label: string;
  icon?: string;            // can be URL or css class
  open?: boolean;
  link?: string | null;
  isActive?: boolean;
  children?: MenuItem[];
}

@Component({
  selector: 'app-top-bar',
  standalone: true,
  imports: [...MATERIAL_IMPORTS, CommonModule],
  templateUrl: './top-bar.component.html',
  styleUrls: ['./top-bar.component.scss'],
})
export class TopBarComponent {
  isCollapsed = false;
  isFullScreenMenuVisible = false;

  activeModuleLabel: string | null = null;
  activeChildLabel: string | null = null;

  userName: string | null = null;
  showLogout = false;

  @Output() toggle = new EventEmitter<boolean>();

  menuItems: MenuItem[] = [];

  constructor(private router: Router) {}

  ngOnInit() {
    // ✅ from your login sessionStorage keys
    this.userName = sessionStorage.getItem('user_name');

    const rolesStr = sessionStorage.getItem('ecowas_user_roles');
    if (rolesStr) {
      try {
        const roles = JSON.parse(rolesStr);
        if (Array.isArray(roles)) this.buildMenuFromApiRoles(roles);
      } catch {
        // ignore parse error
      }
    }

    // restore header labels
    const storedModule = sessionStorage.getItem('activeModuleLabel');
    const storedChild = sessionStorage.getItem('activeChildLabel');
    this.activeModuleLabel = storedModule;
    this.activeChildLabel = storedChild;
  console.log('activeChildLabel',this.activeChildLabel);
  
    // ✅ optional: first login default navigation from API landingUrl
    const hasLoggedInOnce = sessionStorage.getItem('hasLoggedInOnce');
    if (!hasLoggedInOnce) {
      sessionStorage.setItem('hasLoggedInOnce', 'true');

      const landingUrl = sessionStorage.getItem('landingUrl'); // ex: "/Tracer/Tracer_"
      if (landingUrl) {
        // set module label roughly (you can change to a better display label if you want)
        if (!storedModule && !storedChild) {
          sessionStorage.setItem('activeModuleLabel', 'Home');
          this.activeModuleLabel = 'Home';
          sessionStorage.removeItem('activeChildLabel');
          this.activeChildLabel = null;
        }
        this.router.navigateByUrl(landingUrl);
      } else if (!storedModule) {
        sessionStorage.setItem('activeModuleLabel', 'Home');
        this.activeModuleLabel = 'Home';
        sessionStorage.removeItem('activeChildLabel');
        this.activeChildLabel = null;
        this.router.navigateByUrl('/home');
      }
    }

    // update header labels on route change
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        this.activeModuleLabel = sessionStorage.getItem('activeModuleLabel');
        this.activeChildLabel = sessionStorage.getItem('activeChildLabel');
      });
  }

  // ✅ Build menu from YOUR API format
  // roles[] -> role.children[] -> collapse.children[]
  private buildMenuFromApiRoles(roles: any[]): void {
    this.menuItems = roles.map((role: any) => ({
      label: role.title,
      icon: role.icon,
      open: false,
      isActive: false,
      children: (role.children || []).map((collapse: any) => ({
        label: collapse.title,
        icon: collapse.icon,
        open: false,
        isActive: false,
        link: null, // collapse itself usually not navigable
        children: (collapse.children || []).map((item: any) => ({
          label: item.title,
          icon: item.icon,
          link: item.url ?? null,
          open: false,
          isActive: false,
          children: [], // items are leaf nodes
        })),
      })),
    }));
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
    this.toggle.emit(this.isCollapsed);
    if (this.isCollapsed) this.menuItems.forEach((m) => (m.open = false));
  }

  toggleFullScreenMenu() {
    this.isFullScreenMenuVisible = !this.isFullScreenMenuVisible;
  }

  toggleProject(item: MenuItem) {
    this.menuItems.forEach((m) => {
      if (m !== item) {
        m.open = false;
        m.isActive = false;
      }
    });
    item.open = !item.open;
    item.isActive = true;
  }

  toggleParent(parent: MenuItem) {
    parent.open = !parent.open;
  }

  selectChild(item: MenuItem, project: MenuItem, parentHasChildren = false) {
    if (parentHasChildren) {
      this.activeChildLabel = item.label;
      sessionStorage.setItem('activeChildLabel', item.label);

      this.activeModuleLabel = null;
      sessionStorage.removeItem('activeModuleLabel');
    } else {
      this.activeModuleLabel = item.label;
      sessionStorage.setItem('activeModuleLabel', item.label);

      this.activeChildLabel = null;
      sessionStorage.removeItem('activeChildLabel');
    }

    this.isFullScreenMenuVisible = false;

    if (item.link) this.router.navigateByUrl(item.link);
  }

  // ✅ icon helper (URL vs CSS class)
  isImageIcon(icon?: string): boolean {
    if (!icon) return false;
    return icon.startsWith('http') || icon.startsWith('assets/') || icon.includes('.png') || icon.includes('.jpg');
  }

  @HostListener('document:click', ['$event'])
  clickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.fullscreen-menu')) {
      this.menuItems.forEach((m) => (m.open = false));
    }
  }

  logout() {
    sessionStorage.clear();
    localStorage.clear();
    this.router.navigate(['/login'], { replaceUrl: true });
  }

  toggleLogout() {
    this.showLogout = !this.showLogout;
  }
}
