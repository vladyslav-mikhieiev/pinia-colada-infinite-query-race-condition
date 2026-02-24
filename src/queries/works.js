import { useInfiniteQuery } from '@pinia/colada'
import axios from 'axios'
import { computed, ref, watchEffect } from 'vue'

const PER_PAGE = 5

export const useClientWorks = (paramsGetter) => {
  const queryParams = ref({})

  watchEffect(() => {
    queryParams.value = paramsGetter()
  })

  const {
    state: worksState,
    loadNextPage,
    hasNextPage,
    refetch: refetchWorks,
    ...rest
  } = useInfiniteQuery({
    key: () => ['works', queryParams.value],
    query: async ({ pageParam }) => {
      const params = queryParams.value
      console.log(`[query] tab=${params.tab} userId=${params.userId} page=${pageParam}`)

      const { data } = await axios.get('https://jsonplaceholder.typicode.com/posts', {
        params: {
          _page: pageParam,
          _limit: PER_PAGE,
          userId: params.userId,
        },
      })

      return {
        data,
        current_page: pageParam,
        has_more: data.length === PER_PAGE,
      }
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (!lastPage) return null
      const next = lastPage.has_more ? lastPage.current_page + 1 : null
      console.log(
        `[getNextPageParam] page=${lastPage.current_page} has_more=${lastPage.has_more} → next=${next}`,
      )
      return next
    },
  })

  const allItems = computed(() => {
    const pages = worksState.value?.data?.pages
    if (!pages) return []
    return pages.flatMap((page) => page?.data || [])
  })

  const isLoadingMore = ref(false)

  const loadMoreWorks = async () => {
    isLoadingMore.value = true
    await loadNextPage()
    isLoadingMore.value = false
  }

  return {
    allItems,
    worksState,
    hasNextPage,
    queryParams,
    loadMoreWorks,
    isLoadingMore,
    refetchWorks,
    ...rest,
  }
}
