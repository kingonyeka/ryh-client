import type { DriverId } from '../../types';

/** The one panel the driver tabs control. */
export const DRIVER_PANEL_ID = 'driver-panel';

export const driverTabId = (id: DriverId) => `driver-tab-${id}`;

/** "01" … "06", as the list, eyebrow and photo tag show them. */
export const driverNumber = (index: number) => String(index + 1).padStart(2, '0');
