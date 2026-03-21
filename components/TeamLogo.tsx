import { Image, StyleSheet, Text, View } from 'react-native'

interface Props {
  logoUrl: string | null
  shortName: string
  color: string
  size?: number
}

export default function TeamLogo({ logoUrl, shortName, color, size = 48 }: Props) {
  if (logoUrl) {
    return (
      <Image
        source={{ uri: logoUrl }}
        style={[styles.image, { width: size, height: size }]}
        resizeMode="contain"
      />
    )
  }

  return (
    <View
      style={[
        styles.fallback,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: 'rgba(255,255,255,0.2)' },
      ]}
    >
      <Text style={[styles.initials, { fontSize: size * 0.32 }]}>{shortName}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: 'transparent',
  },
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: {
    color: '#fff',
    fontWeight: 'bold',
  },
})
