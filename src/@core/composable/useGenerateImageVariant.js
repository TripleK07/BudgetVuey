import { useTheme } from 'vuetify'
import { useThemeConfig } from '@core/composable/useThemeConfig'

const { skin } = useThemeConfig()

// composable function to return the image variant as per the current theme and skin
export function useGenerateImageVariant(imgLight, imgDark, imgLightBordered, imgDarkBordered, bordered = false) {
  const { global } = useTheme()

  return computed(() => {
    if (global.name.value === 'light') {
      if (skin.value === 'bordered' && bordered)
        return imgLightBordered
      else
        return imgLight
    }
    return (skin.value === 'bordered' && bordered) ? imgDarkBordered : imgDark
  })
}
