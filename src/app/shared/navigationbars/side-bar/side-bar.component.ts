import { NavigationService } from './../../../core/services/navigation.service';
import {
  Component,
  EventEmitter,
  Output,
  HostListener,
  AfterViewInit,
} from '@angular/core';
import { Router, NavigationEnd, RouterLink } from '@angular/router';
import { filter } from 'rxjs/operators';
import { MATERIAL_IMPORTS } from '../../material/material.imports';
import { CommonModule } from '@angular/common';
interface MenuItem {
  label: string;
  icon?: string;
  open?: boolean;
  link?: string;
  isActive?: boolean;
  children?: MenuItem[];
  rolePath?: string;
}

@Component({
  selector: 'app-side-bar',
  standalone: true,
  imports: [...MATERIAL_IMPORTS, RouterLink, CommonModule],
  templateUrl: './side-bar.component.html',
  styleUrl: './side-bar.component.scss',
})
export class SideBarComponent implements AfterViewInit {
  isCollapsed = false;
  selectedChild: string | null = localStorage.getItem('selectedMenuLabel');
  @Output() toggle = new EventEmitter<boolean>();
  private userRoles: string[] = [];
  menuItems: MenuItem[] = [];
  private fullMenuItems: MenuItem[] = [
    {
      label: 'Summary',
      icon: 'bi bi-layout-text-window',
      link: '/summarys/summary',
      rolePath: '/summarys/summary',
    },
    {
      label: 'Subscriber Management',
      icon: 'bi bi-people',
      open: false,
      children: [
        {
          label: 'Blacklist',
          link: '/blacklist-management/blacklist',
          rolePath: '/blacklist-management/blacklist',
        },
        {
          label: 'Whitelist',
          link: '/whitelist-management/whitelist',
          rolePath: '/whitelist-management/whitelist',
        },
      ],
    },
    {
      label: 'Campaign',
      icon: 'bi bi-sliders',
      link: '/campaign-management/Campaign',
      rolePath: '/campaign-management/Campaign',
    },
    {
      label: 'Subscriber Tracer',
      icon: 'bi bi-pin-map',
      link: '/subscriber-tracer/subscriberTracer',
      rolePath: '/subscriber-tracer/subscriberTracer',
    },
    {
      label: 'Tariff Management',
      icon: 'bi bi-phone-flip',
      link: '/tariff/tariff',
      rolePath: '/tariff/tariff',
    },
    {
      label: 'Network Group Management',
      icon: 'bi bi-diagram-3',
      link: '/network/network-class-management',
      rolePath: '/network/network-class-management',
    },
    {
      label: 'Subscriber Group',
      icon: 'bi bi-pci-card-network',
      link: '/subscribergroup/subscriber-group',
      rolePath: '/subscribergroup/subscriber-group',
    },
    {
      label: 'Reports',
      icon: 'bi bi-graph-up-arrow',
      open: false,
      children: [
        {
          label: 'Message Distribution Count',
          link: '/reports/message-count',
          rolePath: '/reports/message-count',
        },
        {
          label: 'Roamer Statistics Report',
          link: '/reports/message-delivery-statistics',
          rolePath: '/reports/message-delivery-statistics',
        },
        {
          label: 'Message Status Report',
          link: '/reports/message-status',
          rolePath: '/reports/message-status',
        },
        {
          label: 'Promotional Message Report',
          link: '/reports/Promotion-Report',
          rolePath: '/reports/Promotion-Report',
        },
      ],
    },
    {
      label: 'SMS PDP',
      icon: 'bi bi-easel3-fill',
      open: false,
      children: [
        {
          label: 'History',
          link: '/smspdp/history',
          rolePath: '/smspdp/history',
        },
      ],
    },
    {
      label: 'Alarm',
      icon: 'bi bi-pci-card-network',
      link: '/alarm/alarm',
      rolePath: '/alarm/alarm',
    },
    {
      label: 'Roaming Usage Threshold',
      icon: 'bi bi-airplane-engines',
      link: '/roamingUsageThreshold/roaming-usage-threshold',
      rolePath: '/roamingUsageThreshold/roaming-usage-threshold',
    },
    {
      label: 'Access Management',
      icon: 'bi bi-kanban-fill',
      open: false,
      children: [
        {
          label: 'Role',
          link: '/access/role',
          rolePath: '/access-management/role',
        },
        {
          label: 'User',
          link: '/access/user',
          rolePath: '/access-management/user',
        },
      ],
    },
  ];
item: any;

  constructor(
    private router: Router,
    private navbarTextService: NavigationService
  ) {
    const rolesString = localStorage.getItem('PERMISSIONS');
    this.userRoles = rolesString ? JSON.parse(rolesString) : [];
    this.menuItems = this.filterMenuItemsByRoles(this.fullMenuItems);
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e: NavigationEnd) => {
        this.setActiveFromUrl(e.urlAfterRedirects, true);
      });
  }

  filterMenuItemsByRoles(items: MenuItem[]): MenuItem[] {
    return items
      .map((item) => {
        const newItem: MenuItem = { ...item };
        if (newItem.children && newItem.children.length) {
          newItem.children = this.filterMenuItemsByRoles(newItem.children);
        }
        const hasRole =
          !!newItem.rolePath && this.userRoles.includes(newItem.rolePath);
        const hasVisibleChildren =
          !!newItem.children && newItem.children.length > 0;
        if (hasRole || hasVisibleChildren) {
          return newItem;
        }
        return null;
      })
      .filter((i): i is MenuItem => i !== null);
  }
  ngAfterViewInit() {
    setTimeout(() => {
      const currentUrl = this.router.url;
      const parentLabelToReorder = this.setActiveFromUrl(currentUrl, true);
      if (parentLabelToReorder) {
        this.reorderMenu(parentLabelToReorder);
      } else if (this.menuItems.length > 0) {
        this.setFirstItemActive();
      }
    }, 0);
  }
  private setActiveFromUrl(
    url: string,
    updateTextAndStorage: boolean
  ): string | null {
    let parentLabelForReorder: string | null = null;
    this.menuItems.forEach((parent) => {
      parent.isActive = false;
      parent.open = false;
      parent.children?.forEach((c) => ((c as any).isActive = false));
      if (parent.children && parent.children.length) {
        const matchedChild = parent.children.find((c) => c.link === url);
        if (matchedChild) {
          parent.isActive = true;
          parent.open = true;
          (matchedChild as any).isActive = true;
          if (updateTextAndStorage) {
            this.selectedChild = matchedChild.label;
            localStorage.setItem('selectedMenuLabel', matchedChild.label);
            this.navbarTextService.updateText(matchedChild.label);
          }
          parentLabelForReorder = parent.label;
        }
      }
      if (!parentLabelForReorder && parent.link === url) {
        parent.isActive = true;
        if (updateTextAndStorage) {
          this.selectedChild = parent.label;
          localStorage.setItem('selectedMenuLabel', parent.label);
          this.navbarTextService.updateText(parent.label);
        }
        parentLabelForReorder = parent.label;
      }
    });
    return parentLabelForReorder;
  }
  private reorderMenu(label: string) {
    const index = this.menuItems.findIndex((m) => m.label === label);
    if (index > -1) {
      const [item] = this.menuItems.splice(index, 1);
      this.menuItems.unshift(item);
    }
  }
  setFirstItemActive() {
    const firstParent = this.menuItems[0];
    firstParent.isActive = true;
    firstParent.open = !!firstParent.children?.length;
    if (firstParent.children?.length) {
      const firstChild = firstParent.children[0];
      this.setActiveItem(firstChild.label, firstChild.link);
    } else if (firstParent.link) {
      this.setActiveItem(firstParent.label, firstParent.link);
    }
  }
  setActiveItem(label: string, link?: string, navigate: boolean = true): void {
    this.selectedChild = label;
    localStorage.setItem('selectedMenuLabel', label);
    this.navbarTextService.updateText(label);
    if (navigate && link) {
      this.router.navigate([link]);
    }
  }
  toggleSubmenu(item: MenuItem): void {
    if (this.isCollapsed) return;
    this.menuItems.forEach((m) => (m.isActive = false));
    item.isActive = true;
    if (item.children?.length) {
      this.menuItems.forEach((m) => {
        if (m !== item) m.open = false;
      });
      item.open = !item.open;
    } else if (item.link) {
      this.setActiveItem(item.label, item.link);
      this.menuItems.forEach((m) => (m.open = false));
    }
  }
  onChildMenuClick(label: string, link: string): void {
    this.setActiveItem(label, link);
  }
  toggleSidebar(): void {
    this.isCollapsed = !this.isCollapsed;
    this.toggle.emit(this.isCollapsed);
    if (this.isCollapsed) {
      this.menuItems.forEach((i) => (i.open = false));
    }
  }
  @HostListener('document:click', ['$event'])
  clickOutside(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const sidebar = document.querySelector('.sidebar');
    if (sidebar && !sidebar.contains(target)) {
      this.menuItems.forEach((m) => (m.open = false));
    }
  }
}
