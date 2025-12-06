import prisma from '../config/database.js';
import { NotFoundError } from '../utils/errors.js';

export const getAllSettings = async () => {
  const settings = await prisma.siteSetting.findMany({
    orderBy: { setting_key: 'asc' },
  });

  // Convert to key-value object
  const settingsObj = {};
  settings.forEach(setting => {
    settingsObj[setting.setting_key] = setting.setting_value;
  });

  return settingsObj;
};

export const getSettingByKey = async (settingKey) => {
  const setting = await prisma.siteSetting.findUnique({
    where: { setting_key: settingKey },
  });

  if (!setting) {
    throw new NotFoundError('Setting');
  }

  return setting;
};

export const createOrUpdateSetting = async (data, createdById) => {
  const setting = await prisma.siteSetting.upsert({
    where: { setting_key: data.setting_key },
    update: {
      setting_value: data.setting_value,
      setting_type: data.setting_type || 'text',
      updated_date: new Date(),
    },
    create: {
      setting_key: data.setting_key,
      setting_value: data.setting_value,
      setting_type: data.setting_type || 'text',
      created_by_id: createdById,
    },
  });

  return setting;
};

export const updateSetting = async (settingKey, data) => {
  const setting = await prisma.siteSetting.findUnique({
    where: { setting_key: settingKey },
  });

  if (!setting) {
    throw new NotFoundError('Setting');
  }

  const updateData = {};

  if (data.setting_value !== undefined) updateData.setting_value = data.setting_value;
  if (data.setting_type !== undefined) updateData.setting_type = data.setting_type;

  const updatedSetting = await prisma.siteSetting.update({
    where: { setting_key: settingKey },
    data: updateData,
  });

  return updatedSetting;
};

export const deleteSetting = async (settingKey) => {
  const setting = await prisma.siteSetting.findUnique({
    where: { setting_key: settingKey },
  });

  if (!setting) {
    throw new NotFoundError('Setting');
  }

  await prisma.siteSetting.delete({
    where: { setting_key: settingKey },
  });

  return { message: 'Setting deleted successfully' };
};

