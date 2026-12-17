declare module 'vue' {
  export interface GlobalComponents {
    ['z-paging']: typeof import('z-paging/types/comps/z-paging')['ZPaging']
    ['z-paging-swiper']: typeof import('z-paging/types/comps/z-paging-swiper')['ZPagingSwiper']
    ['z-paging-swiper-item']: typeof import('z-paging/types/comps/z-paging-swiper-item')['ZPagingSwiperItem']
    ['z-paging-empty-view']: typeof import('z-paging/types/comps/z-paging-empty-view')['ZPagingEmptyView']
    ['z-paging-cell']: typeof import('z-paging/types/comps/z-paging-cell')['ZPagingCell']
  }
}

export {}
