import { DeductionRequest, DeductionResponse, IDeductionService } from '../../types/api';

export class MockApiService implements IDeductionService {
  async deductFolio(request: DeductionRequest): Promise<DeductionResponse> {
    await new Promise((resolve) => setTimeout(resolve, 800));

    const isSuccess = Math.random() > 0.15;

    if (isSuccess) {
      const prev = Math.floor(Math.random() * 100) + 10;
      return {
        success: true,
        message: 'Folio rebajado exitosamente',
        data: {
          processNumber: request.processNumber,
          barcode: request.barcode,
          folioName: request.barcode,
          previousQuantity: prev,
          deductedQuantity: 1,
          remainingQuantity: prev - 1,
          timestamp: new Date().toISOString(),
        },
      };
    }

    return {
      success: false,
      message: 'Error al rebajar folio',
      error: {
        code: 'FOLIO_NOT_FOUND',
        details: 'El folio no existe en el proceso especificado',
      },
    };
  }
}
