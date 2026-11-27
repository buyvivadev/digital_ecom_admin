import Uploader from '@/components/image-uploader/Uploader'
import { useTranslation } from 'react-i18next'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import Switch from 'react-switch'

//internal import
import Label from '@/components/form/label/Label'
import Error from '@/components/form/others/Error'
import PageTitle from '@/components/Typography/PageTitle'
import useSettingSubmit from '@/hooks/useSettingSubmit'
import InputArea from '@/components/form/input/InputArea'
import InputAreaTwo from '@/components/form/input/InputAreaTwo'
import AnimatedContent from '@/components/common/AnimatedContent'
import SwitchToggle from '@/components/form/switch/SwitchToggle'
import SettingContainer from '@/components/settings/SettingContainer'
import SelectTimeZone from '@/components/form/selectOption/SelectTimeZone'
import SelectCurrency from '@/components/form/selectOption/SelectCurrency'
import SelectReceiptSize from '@/components/form/selectOption/SelectPrintSize'
import SelectLanguageThree from '@/components/form/selectOption/SelectLanguageThree'
import { Controller } from 'react-hook-form'

const Setting = () => {
  const {
    watch,
    errors,
    control,
    register,
    isSave,
    setValue,
    isSubmitting,
    onSubmit,
    handleSubmit,
    enableInvoice,
    setEnableInvoice,
    enableGuestOrder,
    setEnableGuestOrder,
    isAllowAutoTranslation,
    setIsAllowAutoTranslation,
    logoUrl,
    setLogoUrl,
    faviconUrl,
    setFaviconUrl,
  } = useSettingSubmit()

  const { t } = useTranslation()

  return (
    <>
      <div className="lg:flex lg:items-center lg:justify-between py-8 gap-2">
        <div className="min-w-0 flex-1">
          <PageTitle>{t('GlobalSetting')}</PageTitle>
        </div>
      </div>

      <AnimatedContent>
        <div className="sm:container mb-6 w-full md:p-6 p-4 mx-auto shadow bg-white dark:bg-gray-800 dark:text-gray-200 rounded-lg">
          <form onSubmit={handleSubmit(onSubmit)}>
            <SettingContainer
              isSave={isSave}
              title={t('GlobalSetting')}
              isSubmitting={isSubmitting}
            >
              <div className="flex-grow scrollbar-hide w-full max-h-full">
                {/* General Settings Section */}
                <div className="bg-white dark:bg-gray-800 dark:text-gray-200 rounded-lg md:p-6">
                  <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">
                    {t('GeneralSetting')}
                  </h2>
                  <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-400">
                    Configure your basic application settings and preferences.
                  </p>

                  <div className="mt-6 space-y-8">
                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <Label label={t('NumberOfImagesPerProduct')} />

                      <div className="mt-2 md:mt-0 md:flex-1 sm:col-span-4">
                        <InputAreaTwo
                          required={true}
                          register={register}
                          label={t('NumberOfImagesPerProduct')}
                          name="number_of_image_per_product"
                          type="number"
                          placeholder={t('NumberOfImagesPerProduct')}
                        />
                        <Error errorName={errors.number_of_image_per_product} />
                      </div>
                    </div>

                    {/*Translation Settings*/}
                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <Label label={t('AllowAutoTranslation')} />
                      <div className="mt-2 sm:col-span-4">
                        <SwitchToggle
                          title={''}
                          handleProcess={setIsAllowAutoTranslation}
                          processOption={isAllowAutoTranslation}
                        />
                      </div>
                    </div>

                    <div
                      className={`grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6 transition-all duration-600 ${
                        isAllowAutoTranslation
                          ? 'opacity-100 visible h-auto'
                          : 'opacity-0 invisible h-0 overflow-hidden'
                      }`}
                    >
                      <div>
                        <Label label={t('TranslationSecretKey')} />

                        <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-400">
                          You can create key from{' '}
                          <a
                            href="https://mymemory.translated.net/doc/keygen.php"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 underline hover:text-indigo-500"
                          >
                            here
                          </a>
                        </p>
                      </div>
                      <div className="mt-2 sm:col-span-4">
                        <InputAreaTwo
                          register={register}
                          label={t('TranslationSecretKey')}
                          name="translation_key"
                          type="password"
                          placeholder={t('TranslationSecretKey')}
                          autoComplete="new-password"
                          required={isAllowAutoTranslation}
                        />
                        <Error errorName={errors.translation_key} />
                      </div>
                    </div>

                    {/*Default Language*/}
                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <Label label={t('DefaultLanguage')} />
                      <div className="mt-2 sm:col-span-4">
                        <SelectLanguageThree
                          required
                          control={control}
                          setValue={setValue}
                          register={register}
                          name="default_language"
                          label={t('DefaultLanguage')}
                        />
                      </div>
                    </div>

                    {/*Default Currency*/}
                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <Label label={t('Default Currency')} />
                      <div className="mt-2 sm:col-span-4">
                        <SelectCurrency
                          control={control}
                          name="default_currency"
                          label="Currency"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <Label label={t('TimeZone')} />
                      <div className="mt-2 sm:col-span-4">
                        <SelectTimeZone
                          name="default_time_zone"
                          label="Time Zone"
                          control={control}
                        />
                        <Error errorName={errors.default_time_zone} />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <Label label={t('DefaultDateFormat')} />
                      <div className="mt-2 sm:col-span-4">
                        <Controller
                          name="default_date_format"
                          control={control}
                          rules={{
                            required: 'Default date format is required',
                          }}
                          render={({ field }) => (
                            <Select
                              value={field.value || ''}
                              onValueChange={(value) => field.onChange(value)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={t('DefaultDateFormat')} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem key="mmddyyyy" value="MM/DD/YYYY">
                                  MM/DD/YYYY
                                </SelectItem>
                                <SelectItem key="dmmyyyy" value="D MMM, YYYY">
                                  D MMM, YYYY
                                </SelectItem>
                                <SelectItem key="mmmdyyyy" value="MMM D, YYYY">
                                  MMM D, YYYY
                                </SelectItem>
                                <SelectItem key="mdyyyy" value="M/D/YYYY">
                                  M/D/YYYY
                                </SelectItem>
                                <SelectItem key="mmmmdyyyy" value="MMMM D, YYYY">
                                  MMMM D, YYYY
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          )}
                        />
                        <Error errorName={errors.default_date_format} />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <Label label={t('ReceiptSize')} />
                      <div className="mt-2 sm:col-span-4">
                        <SelectReceiptSize
                          label="Receipt Size"
                          control={control}
                          name="receipt_size"
                          required={true}
                        />

                        <Error errorName={errors.receipt_size} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Invoice Settings Section */}
                <div className="bg-white dark:bg-gray-800 dark:text-gray-200 rounded-lg md:p-6 ">
                  <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">
                    Invoice Settings
                  </h2>
                  <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-400">
                    Configure invoice generation and email sending preferences.
                  </p>

                  <div className="mt-6 space-y-8">
                    <div className="flex items-center gap-x-3">
                      <SwitchToggle
                        id="enable-invoice"
                        processOption={enableInvoice}
                        handleProcess={setEnableInvoice}
                      />
                      <label className="block text-sm/6 font-medium text-gray-900 dark:text-gray-100">
                        Enable Invoice Send to Customer by email
                      </label>
                    </div>

                    <div
                      className={`transition-all duration-600 ${
                        enableInvoice
                          ? 'opacity-100 visible h-auto'
                          : 'opacity-0 invisible h-0 overflow-hidden'
                      }`}
                    >
                      <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                        <Label label="From Email" />

                        <div className="mt-2 sm:col-span-4">
                          <InputArea
                            required={enableInvoice}
                            register={register}
                            label="From Email"
                            name="from_email"
                            type="email"
                            placeholder="Enter from email on custom invoice"
                          />
                          <Error errorName={errors.from_email} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Company Information Section */}
                <div className="bg-white dark:bg-gray-800 dark:text-gray-200 rounded-lg md:p-6 ">
                  <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">
                    Company Information
                  </h2>
                  <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-400">
                    Enter your company details that will appear on invoices and receipts.
                  </p>

                  <div className="mt-6 space-y-8">
                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <Label label="From Email" />

                      <div className="mt-2 sm:col-span-4">
                        <InputAreaTwo
                          required={true}
                          register={register}
                          label={t('ShopName')}
                          name="shop_name"
                          type="text"
                          placeholder={t('ShopName')}
                        />
                        <Error errorName={errors.shop_name} />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <Label label={t('InvoiceCompanyName')} />
                      <div className="mt-2 sm:col-span-4">
                        <InputAreaTwo
                          required={true}
                          register={register}
                          label={t('InvoiceCompanyName')}
                          name="company_name"
                          type="text"
                          placeholder={t('InvoiceCompanyName')}
                        />
                        <Error errorName={errors.company_name} />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <label
                        htmlFor="vat_number"
                        className="block text-sm/6 font-medium text-gray-900 dark:text-gray-100"
                      >
                        {t('VatNumber')}
                      </label>
                      <div className="mt-2 sm:col-span-4">
                        <InputAreaTwo
                          register={register}
                          label="VAT Number"
                          name="vat_number"
                          type="text"
                          placeholder="VAT Number"
                        />
                        <Error errorName={errors.vat_number} />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <Label label={t('AddressLine')} />

                      <div className="mt-2 sm:col-span-4">
                        <InputAreaTwo
                          required={true}
                          register={register}
                          label="Address"
                          name="address"
                          type="text"
                          placeholder="Address"
                        />
                        <Error errorName={errors.address} />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <Label label={t('PostCode')} />

                      <div className="mt-2 sm:col-span-4">
                        <InputAreaTwo
                          register={register}
                          label="Post Code"
                          name="post_code"
                          type="text"
                          placeholder="Post Code"
                        />
                        <Error errorName={errors.post_code} />
                      </div>
                    </div>

                    {/* TELEPHONE NUMBER */}
                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <Label label={t('Telephone Number')} />

                      <div className="mt-2 sm:col-span-4">
                        <InputAreaTwo
                          register={register}
                          label="Telephone Number"
                          name="tel_num"
                          type="text"
                          placeholder="Telephone Number"
                        />
                        <Error errorName={errors.tel_num} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contact Information Section */}
                <div className="bg-white dark:bg-gray-800 dark:text-gray-200 rounded-lg p-6 ">
                  <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">
                    Contact Information
                  </h2>
                  <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-400">
                    Provide contact details for customer communication and support.
                  </p>

                  <div className="mt-6 space-y-8">
                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <Label label={t('GlobalContactNumber')} />
                      <div className="mt-2 sm:col-span-4">
                        <InputAreaTwo
                          required={true}
                          register={register}
                          label="Phone"
                          name="contact"
                          type="text"
                          placeholder="Contact Number"
                        />
                        <Error errorName={errors.contact} />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <Label label={t('FooterEmail')} />

                      <div className="mt-2 sm:col-span-4">
                        <InputAreaTwo
                          required={true}
                          register={register}
                          label="Email"
                          name="email"
                          type="text"
                          placeholder="Email"
                        />
                        <Error errorName={errors.email} />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <Label label="LINE ID" />

                      <div className="mt-2 sm:col-span-4">
                        <InputAreaTwo
                          register={register}
                          label="LINE ID"
                          name="line_id"
                          type="text"
                          placeholder="@LineOA"
                        />
                        <Error errorName={errors.line_id} />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-5 items-center sm:grid-cols-12 gap-3 md:gap-5 xl:gap-6 lg:gap-6 mb-6">
                      <Label label={t('WebSite')} />

                      <div className="mt-2 sm:col-span-4">
                        <InputAreaTwo
                          register={register}
                          label="Website"
                          name="website"
                          type="text"
                          placeholder="Web Site"
                        />
                        <Error errorName={errors.website} />
                      </div>
                    </div>
                  </div>
                </div>

                {/* CHECKOUT SETTING */}
                <div className="bg-white dark:bg-gray-800 dark:text-gray-200 rounded-lg p-6 mt-6">
                  <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">
                    การชำระเงิน (Checkout)
                  </h2>
                  <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-400">
                    เลือกว่าจะให้ลูกค้ากรอกที่อยู่จัดส่งและเสียค่าจัดส่งเมื่อไหร่
                  </p>

                  <div className="mt-6 space-y-3">
                    {[
                      {
                        value: 'auto',
                        title: 'อัตโนมัติตามสินค้า (แนะนำ)',
                        desc: 'ถ้าในตะกร้ามีแต่สินค้าดิจิทัล (ที่ติ๊ก "สินค้าดิจิทัล" ในหน้าสินค้า) จะกรอกแค่ ชื่อ นามสกุล อีเมล เบอร์โทร ไม่มีที่อยู่และไม่คิดค่าจัดส่ง แต่ถ้ามีสินค้าที่ไม่ได้ติ๊กอย่างน้อย 1 ชิ้น จะให้กรอกที่อยู่และคิดค่าจัดส่ง',
                      },
                      {
                        value: 'off',
                        title: 'ไม่ถามที่อยู่เลย (สำหรับ Digital Product)',
                        desc: 'ทุกออเดอร์ใช้ข้อมูลจากที่กรอกไว้ในโปรไฟล์',
                      },
                      {
                        value: 'always',
                        title: 'ถามที่อยู่ทุกออเดอร์',
                        desc: 'ลูกค้าต้องกรอกที่อยู่จัดส่งและเสียค่าจัดส่งทุกครั้ง แม้เป็นสินค้าดิจิทัล',
                      },
                    ].map((opt) => (
                      <label
                        key={opt.value}
                        className="flex cursor-pointer items-start gap-3 rounded-md border border-gray-200 p-4 dark:border-gray-600"
                      >
                        <input
                          type="radio"
                          value={opt.value}
                          checked={(watch('shipping_address_mode') || 'auto') === opt.value}
                          onChange={() => setValue('shipping_address_mode', opt.value)}
                          className="mt-1 h-4 w-4"
                        />
                        <span>
                          <span className="block text-sm font-medium">{opt.title}</span>
                          <span className="mt-0.5 block text-xs text-gray-500">{opt.desc}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* LOGO + FAVICON */}
                <div className="bg-white dark:bg-gray-800 dark:text-gray-200 rounded-lg p-6 mt-6">
                  <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">โลโก้และไอคอนเว็บ</h2>
                  <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-400">
                    โลโก้จะแสดงที่แถบเมนูหน้าร้าน ในอีเมลที่ส่งให้ลูกค้า และในไฟล์ใบเสร็จ PDF
                    ส่วนไอคอนเว็บ (favicon) คือรูปเล็กๆ บนแท็บของเบราว์เซอร์ ถ้าไม่อัปโหลด ระบบจะใช้ของเดิม
                  </p>

                  <div className="mt-6 grid gap-6 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium">โลโก้ร้าน</label>
                      <Uploader
                        imageUrl={logoUrl}
                        setImageUrl={setLogoUrl}
                        folder="sale-dee/brand"
                        targetWidth={600}
                        targetHeight={600}
                      />
                      <p className="mt-2 text-xs text-gray-500">แนะนำไฟล์ PNG พื้นหลังโปร่งใส ความกว้างราว 400–600 พิกเซล</p>
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium">ไอคอนเว็บ (Favicon)</label>
                      <Uploader
                        imageUrl={faviconUrl}
                        setImageUrl={setFaviconUrl}
                        folder="sale-dee/brand"
                        targetWidth={256}
                        targetHeight={256}
                      />
                      <p className="mt-2 text-xs text-gray-500">แนะนำรูปจัตุรัส PNG ขนาดอย่างน้อย 128×128 พิกเซล</p>
                    </div>
                  </div>
                </div>

                {/* SOCIAL ICON SETTING */}
                <div className="bg-white dark:bg-gray-800 dark:text-gray-200 rounded-lg p-6 mt-6">
                  <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">
                    Social Icon Visibility
                  </h2>

                  <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-400">
                    Enable or disable social media icons on the website.
                  </p>

                  <div className="mt-6 space-y-5">
                    {/* Facebook */}
                    <div className="pb-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium">Facebook</span>

                        <Switch
                          checked={watch('socialIcons.facebook') || false}
                          onChange={(value) => setValue('socialIcons.facebook', value)}
                          checkedIcon={false}
                          uncheckedIcon={false}
                        />
                      </div>

                      <InputAreaTwo
                        register={register}
                        label="Facebook Link"
                        name="socialLinks.facebook"
                        type="url"
                        placeholder="https://facebook.com/yourpage"
                      />
                    </div>

                    {/* X */}
                    <div className="pb-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium">X</span>

                        <Switch
                          checked={watch('socialIcons.x') || false}
                          onChange={(value) => setValue('socialIcons.x', value)}
                          checkedIcon={false}
                          uncheckedIcon={false}
                        />
                      </div>

                      <InputAreaTwo
                        register={register}
                        label="X Link"
                        name="socialLinks.x"
                        type="url"
                        placeholder="https://x.com/yourpage"
                      />
                    </div>

                    {/* Pinterest */}
                    <div className="pb-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium">Pinterest</span>

                        <Switch
                          checked={watch('socialIcons.pinterest') || false}
                          onChange={(value) => setValue('socialIcons.pinterest', value)}
                          checkedIcon={false}
                          uncheckedIcon={false}
                        />
                      </div>

                      <InputAreaTwo
                        register={register}
                        label="Pinterest Link"
                        name="socialLinks.pinterest"
                        type="url"
                        placeholder="https://pinterest.com/yourpage"
                      />
                    </div>

                    {/* Linkedin */}
                    <div className="pb-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium">Linkedin</span>

                        <Switch
                          checked={watch('socialIcons.linkedin') || false}
                          onChange={(value) => setValue('socialIcons.linkedin', value)}
                          checkedIcon={false}
                          uncheckedIcon={false}
                        />
                      </div>

                      <InputAreaTwo
                        register={register}
                        label="Linkedin Link"
                        name="socialLinks.linkedin"
                        type="url"
                        placeholder="https://linkedin.com/company/yourpage"
                      />
                    </div>

                    {/* Whatsapp */}
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium">Whatsapp</span>

                        <Switch
                          checked={watch('socialIcons.whatsapp') || false}
                          onChange={(value) => setValue('socialIcons.whatsapp', value)}
                          checkedIcon={false}
                          uncheckedIcon={false}
                        />
                      </div>

                      <InputAreaTwo
                        register={register}
                        label="Whatsapp Link"
                        name="socialLinks.whatsapp"
                        type="url"
                        placeholder="https://wa.me/66812345678"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </SettingContainer>
          </form>
        </div>
      </AnimatedContent>
    </>
  )
}
export default Setting
