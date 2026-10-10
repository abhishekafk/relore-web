export let mockNeedRefresh = true;
export const mockUpdateServiceWorker = () => Promise.resolve();

export function setMockNeedRefresh(val: boolean) {
  mockNeedRefresh = val;
}

export function useRegisterSW() {
  return {
    needRefresh: [mockNeedRefresh, (val: boolean) => { mockNeedRefresh = val; }] as [boolean, (val: boolean) => void],
    offlineReady: [false, () => {}] as [boolean, (val: boolean) => void],
    updateServiceWorker: mockUpdateServiceWorker,
  };
}
