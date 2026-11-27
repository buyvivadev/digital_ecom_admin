import requests from './httpService'

const DigitalServices = {
  getUploadSignature: async () => requests.get('/digital/upload-signature'),
  getAssets: async (productId) => requests.get(`/digital/assets/${productId}`),
  saveAssets: async (productId, assets) => requests.put(`/digital/assets/${productId}`, { assets }),
}

export default DigitalServices
