import agent from '../../../shared/api/agent'
import { db } from '../../../shared/api/db'
import { CryptoService } from '../../../shared/utils/cryptoService'
import { getDeviceInfo } from '../../../shared/utils/deviceUtils'
import type {
  ChangePasswordData,
  RegisterData,
  ResetPasswordData,
} from '../types/auth'

export const AuthService = {
  async login(email: string, password: string): Promise<void> {
    const authData = await db.auth.toCollection().last()

    if (!authData?.deviceId) {
      throw new Error('Device not found. Re-registration required.')
    }

    const response = await agent.Auth.login({
      email: email.trim(),
      password,
      deviceId: authData.deviceId,
    })

    if (!response.accessToken) {
      throw new Error('The server did not return the token.')
    }

    await db.auth.put({ ...authData, token: response.accessToken })
  },

  async register(
    username: string,
    email: string,
    password: string,
  ): Promise<void> {
    const identity = CryptoService.generateIdentityKeys()
    const signedPreKey = CryptoService.generateSignedPreKey(identity.privateKey)
    const oneTimePreKeys = CryptoService.generateOneTimePreKeys(50)
    const device = getDeviceInfo()

    const registerDto: RegisterData = {
      username,
      email,
      password,
      deviceName: device.name,
      deviceType: device.type,
      publicIdentityKey: identity.publicKey,
      signedPreKey: signedPreKey.publicKey,
      signedPreKeySignature: signedPreKey.signature,
      oneTimePreKeys: oneTimePreKeys.map((key) => key.publicKey),
    }

    const response = await agent.Auth.register(registerDto)

    await db.auth.put({
      deviceId: response.deviceId,
      token: response.accessToken,
      identity,
      signedPreKey,
      oneTimePreKeys,
      chats: [],
    })
  },

  requestPasswordReset(email: string) {
    return agent.Auth.forgotPassword(email)
  },

  resetPassword(data: ResetPasswordData) {
    return agent.Auth.resetPassword(data)
  },

  changePassword(currentPassword: string, newPassword: string) {
    const data: ChangePasswordData = { currentPassword, newPassword }
    return agent.Auth.changePassword(data)
  },
}
