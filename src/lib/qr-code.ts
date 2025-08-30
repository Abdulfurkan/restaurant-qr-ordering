import QRCode from 'qrcode'
import { generateTableQRData } from '@/lib/utils'

export class QRCodeService {
  static async generateQRCode(restaurantId: string, tableNumber: string): Promise<string> {
    try {
      const qrData = generateTableQRData(restaurantId, tableNumber)
      
      // Generate QR code as data URL
      const qrCodeDataURL = await QRCode.toDataURL(qrData, {
        errorCorrectionLevel: 'M',
        type: 'image/png',
        quality: 0.92,
        margin: 1,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        width: 256,
      })
      
      return qrCodeDataURL
    } catch (error) {
      console.error('QR Code generation failed:', error)
      throw new Error('Failed to generate QR code')
    }
  }

  static async generateQRCodeSVG(restaurantId: string, tableNumber: string): Promise<string> {
    try {
      const qrData = generateTableQRData(restaurantId, tableNumber)
      
      // Generate QR code as SVG
      const qrCodeSVG = await QRCode.toString(qrData, {
        type: 'svg',
        errorCorrectionLevel: 'M',
        margin: 1,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        },
        width: 256,
      })
      
      return qrCodeSVG
    } catch (error) {
      console.error('QR Code SVG generation failed:', error)
      throw new Error('Failed to generate QR code SVG')
    }
  }

  static generateTableQRToken(restaurantId: string, tableId: string): string {
    return `${restaurantId}-${tableId}-${Date.now()}`
  }
}