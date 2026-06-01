import { useApi } from '~/composables/useApi'

export class DashboardRepository {
  private api = useApi()

  async getDashboardData(smeId: string | number = 'me', params?: any): Promise<any> {
    const response: any = await this.api(`/sme/dashboard`, { query: params })
    return response.data || response
  }
}
