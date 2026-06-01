import { DashboardRepository } from './dashboard.repository'

export class DashboardService {
  private repo = new DashboardRepository()

  async getDashboardData(smeId: string | number, programId?: string | number) {
    const params = programId ? { program_id: programId } : {}
    return await this.repo.getDashboardData(smeId, params)
  }
}
