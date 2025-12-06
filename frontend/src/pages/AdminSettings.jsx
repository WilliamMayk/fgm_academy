import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Settings, Calendar, FileText, Image, Globe, Loader2, Save, Upload, CheckCircle2, ImageIcon, Plus, Trash2 } from 'lucide-react';
import ImageGalleryDialog from '../components/admin/ImageGalleryDialog';

export default function AdminSettings() {
  const [batches, setBatches] = useState([]);
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newBatch, setNewBatch] = useState({ 
    batch_name: '', 
    school: '', 
    admission_open_date: '', 
    admission_close_date: '', 
    start_date: '', 
    end_date: '' 
  });
  const [uploading, setUploading] = useState(false);
  const [contentChanges, setContentChanges] = useState({});
  const [brandingChanges, setBrandingChanges] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);
  const [showBrandingSuccess, setShowBrandingSuccess] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [currentImageField, setCurrentImageField] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const allBatches = await base44.entities.Batch.list('-created_date');
    const siteSettings = await base44.entities.SiteSettings.list();
    
    const settingsObj = {};
    siteSettings.forEach(s => {
      settingsObj[s.setting_key] = s.setting_value;
    });
    
    setBatches(allBatches);
    setSettings(settingsObj);
    setLoading(false);
  };

  const createBatch = async () => {
    if (!newBatch.batch_name || !newBatch.school || !newBatch.admission_open_date || 
        !newBatch.admission_close_date || !newBatch.start_date || !newBatch.end_date) {
      alert('Please fill in all batch details');
      return;
    }
    
    setSaving(true);
    await base44.entities.Batch.create({
      batch_name: newBatch.batch_name,
      school: newBatch.school,
      admission_open_date: newBatch.admission_open_date,
      admission_close_date: newBatch.admission_close_date,
      start_date: newBatch.start_date,
      end_date: newBatch.end_date,
      is_active: true
    });
    
    setNewBatch({ 
      batch_name: '', 
      school: '', 
      admission_open_date: '', 
      admission_close_date: '', 
      start_date: '', 
      end_date: '' 
    });
    await fetchData();
    setSaving(false);
  };

  const getAdmissionStatus = (batch) => {
    if (!batch.admission_open_date || !batch.admission_close_date) return 'Not Set';
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const openDate = new Date(batch.admission_open_date);
    const closeDate = new Date(batch.admission_close_date);
    
    if (today < openDate) return 'Upcoming';
    if (today > closeDate) return 'Closed';
    return 'Open';
  };

  const toggleBatchStatus = async (batch) => {
    await base44.entities.Batch.update(batch.id, { is_active: !batch.is_active });
    fetchData();
  };

  const deleteBatch = async (batchId) => {
    if (!confirm('Are you sure you want to delete this batch?')) return;
    await base44.entities.Batch.delete(batchId);
    fetchData();
  };

  const saveSetting = async (key, value) => {
    setSaving(true);
    const existing = await base44.entities.SiteSettings.filter({ setting_key: key });
    
    if (existing.length > 0) {
      await base44.entities.SiteSettings.update(existing[0].id, { 
        setting_value: value,
        setting_type: 'text'
      });
    } else {
      await base44.entities.SiteSettings.create({
        setting_key: key,
        setting_value: value,
        setting_type: 'text'
      });
    }
    
    fetchData();
    setSaving(false);
  };

  const saveAllContent = async () => {
    setSaving(true);
    for (const [key, value] of Object.entries(contentChanges)) {
      const existing = await base44.entities.SiteSettings.filter({ setting_key: key });
      
      if (existing.length > 0) {
        await base44.entities.SiteSettings.update(existing[0].id, { 
          setting_value: value,
          setting_type: 'text'
        });
      } else {
        await base44.entities.SiteSettings.create({
          setting_key: key,
          setting_value: value,
          setting_type: 'text'
        });
      }
    }
    setContentChanges({});
    await fetchData();
    setSaving(false);
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleContentChange = (key, value) => {
    setContentChanges(prev => ({ ...prev, [key]: value }));
  };

  const handleBrandingChange = (key, value) => {
    setBrandingChanges(prev => ({ ...prev, [key]: value }));
  };

  const saveAllBranding = async () => {
    setSaving(true);
    for (const [key, value] of Object.entries(brandingChanges)) {
      const existing = await base44.entities.SiteSettings.filter({ setting_key: key });
      
      if (existing.length > 0) {
        await base44.entities.SiteSettings.update(existing[0].id, { 
          setting_value: value,
          setting_type: 'text'
        });
      } else {
        await base44.entities.SiteSettings.create({
          setting_key: key,
          setting_value: value,
          setting_type: 'text'
        });
      }
    }
    setBrandingChanges({});
    await fetchData();
    setSaving(false);
    setShowBrandingSuccess(true);
    setTimeout(() => {
      setShowBrandingSuccess(false);
      window.location.reload();
    }, 1500);
  };

  const handleImageUpload = async (e, settingKey) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    
    // Save to Asset entity
    await base44.entities.Asset.create({
      file_url,
      file_name: file.name,
      file_type: 'image',
      thumbnail_url: file_url
    });

    await saveSetting(settingKey, file_url);
    setUploading(false);
    setTimeout(() => window.location.reload(), 1000);
  };

  const openGallery = (fieldName) => {
    setCurrentImageField(fieldName);
    setShowGallery(true);
  };

  const handleImageSelect = async (imageUrl) => {
    if (currentImageField) {
      await saveSetting(currentImageField, imageUrl);
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-blue-900 mb-2">Settings</h1>
          <p className="text-slate-600">Manage admission, content and branding</p>
        </div>

        <Tabs defaultValue="admission" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-4">
            <TabsTrigger value="admission">Admission</TabsTrigger>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="branding">Branding</TabsTrigger>
            <TabsTrigger value="seo">SEO</TabsTrigger>
          </TabsList>

          {/* Batch Management */}
          <TabsContent value="admission">
            <div className="space-y-6">
              {/* Create New Batch */}
              <Card className="border-2 border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Plus className="w-5 h-5" />
                    Create New Batch
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Batch Name *</Label>
                      <Input
                        placeholder="e.g., ICDS 2024 Batch A"
                        value={newBatch.batch_name}
                        onChange={(e) => setNewBatch({ ...newBatch, batch_name: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>School/Program *</Label>
                      <Select value={newBatch.school} onValueChange={(value) => setNewBatch({ ...newBatch, school: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select school" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ICDS">ICDS - Icon of Christ Discipleship School</SelectItem>
                          <SelectItem value="KAS">KAS - Kingdom Ambassadors School</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Admission Opens *</Label>
                      <Input
                        type="date"
                        value={newBatch.admission_open_date}
                        onChange={(e) => setNewBatch({ ...newBatch, admission_open_date: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Admission Closes *</Label>
                      <Input
                        type="date"
                        value={newBatch.admission_close_date}
                        onChange={(e) => setNewBatch({ ...newBatch, admission_close_date: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Program Start Date *</Label>
                      <Input
                        type="date"
                        value={newBatch.start_date}
                        onChange={(e) => setNewBatch({ ...newBatch, start_date: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>Program End Date *</Label>
                      <Input
                        type="date"
                        value={newBatch.end_date}
                        onChange={(e) => setNewBatch({ ...newBatch, end_date: e.target.value })}
                      />
                    </div>
                  </div>
                  <Button
                    onClick={createBatch}
                    disabled={saving}
                    className="w-full bg-blue-900 hover:bg-blue-800"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Batch
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

              {/* Existing Batches */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-700">Existing Batches ({batches.length})</h3>
                {batches.map((batch) => {
                  const admissionStatus = getAdmissionStatus(batch);
                  return (
                    <Card key={batch.id}>
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Calendar className="w-5 h-5" />
                            <div>
                              <p className="text-lg">{batch.batch_name}</p>
                              <p className="text-sm font-normal text-slate-500">{batch.school}</p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Badge className={
                              admissionStatus === 'Open' ? 'bg-green-500' : 
                              admissionStatus === 'Upcoming' ? 'bg-blue-500' : 
                              'bg-red-500'
                            }>
                              Admission: {admissionStatus.toUpperCase()}
                            </Badge>
                            <Badge className={batch.is_active ? 'bg-green-500' : 'bg-slate-400'}>
                              {batch.is_active ? 'ACTIVE' : 'INACTIVE'}
                            </Badge>
                          </div>
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <Label>Admission Opens</Label>
                            <Input
                              type="date"
                              defaultValue={batch.admission_open_date}
                              onBlur={(e) => base44.entities.Batch.update(batch.id, { admission_open_date: e.target.value }).then(fetchData)}
                            />
                          </div>
                          <div>
                            <Label>Admission Closes</Label>
                            <Input
                              type="date"
                              defaultValue={batch.admission_close_date}
                              onBlur={(e) => base44.entities.Batch.update(batch.id, { admission_close_date: e.target.value }).then(fetchData)}
                            />
                          </div>
                          <div>
                            <Label>Program Start Date</Label>
                            <Input
                              type="date"
                              defaultValue={batch.start_date}
                              onBlur={(e) => base44.entities.Batch.update(batch.id, { start_date: e.target.value }).then(fetchData)}
                            />
                          </div>
                          <div>
                            <Label>Program End Date</Label>
                            <Input
                              type="date"
                              defaultValue={batch.end_date}
                              onBlur={(e) => base44.entities.Batch.update(batch.id, { end_date: e.target.value }).then(fetchData)}
                            />
                          </div>
                        </div>

                        <div className="flex gap-3 pt-4 border-t">
                          <Button
                            onClick={() => toggleBatchStatus(batch)}
                            className={`flex-1 ${batch.is_active ? 'bg-amber-500 hover:bg-amber-600' : 'bg-green-500 hover:bg-green-600'}`}
                          >
                            {batch.is_active ? 'Deactivate Batch' : 'Activate Batch'}
                          </Button>
                          <Button
                            onClick={() => deleteBatch(batch.id)}
                            variant="destructive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
                {batches.length === 0 && (
                  <Card>
                    <CardContent className="py-12 text-center text-slate-500">
                      No batches created yet. Create your first batch above.
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Content Management */}
          <TabsContent value="content">
            <div className="space-y-6">
              {/* Hero Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Hero Section
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Hero Title</Label>
                    <Textarea
                      rows={2}
                      defaultValue={settings.hero_title || 'Discover Your Identity In Christ, Live As A Manifesting Son Of God'}
                      onChange={(e) => handleContentChange('hero_title', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Hero Subtitle</Label>
                    <Textarea
                      rows={2}
                      defaultValue={settings.hero_subtitle || 'See and live the life in Christ differently, through this kingdom discipleship and leadership training'}
                      onChange={(e) => handleContentChange('hero_subtitle', e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* About/Mission Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Our Calling
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Mission Statement</Label>
                    <Textarea
                      rows={4}
                      defaultValue={settings.mission_text || 'FGM Academy exists to awaken sons of God to their true identity in Christ and equip them to live as the manifestation of His Kingdom in every sphere of life on earth'}
                      onChange={(e) => handleContentChange('mission_text', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Vision Statement</Label>
                    <Textarea
                      rows={4}
                      defaultValue={settings.vision_text || 'The formation of the glorious Church on earth without spot or wrinkle; comprising sons of God in living as the manifestation of the fullness of Christ and liberating creation into our glorious liberty.'}
                      onChange={(e) => handleContentChange('vision_text', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Goals - Goal 1</Label>
                    <Textarea
                      rows={2}
                      defaultValue={settings.goal_1 || 'Impart Christ consciousness to sons of God'}
                      onChange={(e) => handleContentChange('goal_1', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Goals - Goal 2</Label>
                    <Textarea
                      rows={2}
                      defaultValue={settings.goal_2 || 'Awaken sons of God to living on earth as ambassadors of our heavenly kingdom'}
                      onChange={(e) => handleContentChange('goal_2', e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* ICDS Program */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    ICDS Program Content
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Program Description</Label>
                    <Textarea
                      rows={2}
                      defaultValue={settings.icds_description || 'A foundational course to awaken you to your identity and manner of life in Christ'}
                      onChange={(e) => handleContentChange('icds_description', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Program Goal</Label>
                    <Textarea
                      rows={2}
                      defaultValue={settings.icds_goal || "To impart Christ consciousness (a complete self-realization that you're really new and as He is, so are you in this world)"}
                      onChange={(e) => handleContentChange('icds_goal', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Eligibility</Label>
                    <Input
                      defaultValue={settings.icds_eligibility || 'All sons and daughters of God on the Earth'}
                      onChange={(e) => handleContentChange('icds_eligibility', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Duration</Label>
                    <Input
                      defaultValue={settings.icds_duration || '6 Weeks Onsite Discipleship Training'}
                      onChange={(e) => handleContentChange('icds_duration', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>What You'll Learn (comma separated)</Label>
                    <Textarea
                      rows={2}
                      defaultValue={settings.icds_learning || 'Your New Identity in Christ, Kingdom Principles & Spirit-Led Living, Practical Application of Faith'}
                      onChange={(e) => handleContentChange('icds_learning', e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* KAS Program */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    KAS Program Content
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Program Description</Label>
                    <Textarea
                      rows={2}
                      defaultValue={settings.kas_description || 'Advanced course to acquire the skill of physically infiltrating the earth with the kingdom of Christ'}
                      onChange={(e) => handleContentChange('kas_description', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Program Goal</Label>
                    <Textarea
                      rows={2}
                      defaultValue={settings.kas_goal || 'Impart the culture of heavenly life - living for kingdom advancement'}
                      onChange={(e) => handleContentChange('kas_goal', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Sphere of Influence</Label>
                    <Textarea
                      rows={2}
                      defaultValue={settings.kas_sphere || 'Advanced training for kingdom leaders and influencers in family, ministry, government, business and education'}
                      onChange={(e) => handleContentChange('kas_sphere', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Eligibility (comma separated)</Label>
                    <Input
                      defaultValue={settings.kas_eligibility || 'ICDS Graduates, Kingdom-minded Leaders'}
                      onChange={(e) => handleContentChange('kas_eligibility', e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Contact Information */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Email Address</Label>
                    <Input
                      type="email"
                      defaultValue={settings.contact_email || 'academy@finalglobalmovement.org'}
                      onChange={(e) => handleContentChange('contact_email', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Phone Number 1</Label>
                    <Input
                      defaultValue={settings.contact_phone1 || '+233 557 927 744'}
                      onChange={(e) => handleContentChange('contact_phone1', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Phone Number 2</Label>
                    <Input
                      defaultValue={settings.contact_phone2 || '+233 271 224 472'}
                      onChange={(e) => handleContentChange('contact_phone2', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Physical Address</Label>
                    <Textarea
                      rows={3}
                      defaultValue={settings.contact_address || 'Good Life Center 2, Korle Gonno, Accra - Ghana'}
                      onChange={(e) => handleContentChange('contact_address', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Google Maps Link</Label>
                    <Input
                      defaultValue={settings.contact_maps_link || 'https://maps.app.goo.gl/tNkEGWdF6NcfNMR28'}
                      onChange={(e) => handleContentChange('contact_maps_link', e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Save Button */}
              <div className="flex justify-end items-center gap-4">
                {showSuccess && (
                  <div className="flex items-center gap-2 text-green-600 font-medium">
                    <CheckCircle2 className="w-5 h-5" />
                    Changes saved successfully!
                  </div>
                )}
                <Button
                  onClick={saveAllContent}
                  disabled={saving || Object.keys(contentChanges).length === 0}
                  className="bg-blue-900 hover:bg-blue-800"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save All Changes
                    </>
                  )}
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Branding */}
          <TabsContent value="branding">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Site Identity
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Site Name</Label>
                    <Input
                      defaultValue={settings.site_name || 'FGM Academy'}
                      onChange={(e) => handleBrandingChange('site_name', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Site Tagline</Label>
                    <Input
                      defaultValue={settings.site_tagline || 'Christian Leadership Training'}
                      onChange={(e) => handleBrandingChange('site_tagline', e.target.value)}
                    />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Image className="w-5 h-5" />
                    Visual Assets
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label>Logo / Site Icon</Label>
                    <div className="mt-2">
                      {settings.logo_url && (
                        <img src={settings.logo_url} alt="Logo" className="w-20 h-20 object-contain mb-3" />
                      )}
                      <div className="flex gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => openGallery('logo_url')}
                          className="flex-1"
                        >
                          <ImageIcon className="w-4 h-4 mr-2" />
                          Choose from Library
                        </Button>
                        <label className="flex-1">
                          <Button
                            type="button"
                            variant="outline"
                            disabled={uploading}
                            className="w-full"
                            onClick={() => document.getElementById('logo-upload').click()}
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            {uploading ? 'Uploading...' : 'Upload New'}
                          </Button>
                          <Input
                            id="logo-upload"
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, 'logo_url')}
                            disabled={uploading}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label>Favicon</Label>
                    <div className="mt-2">
                      {settings.favicon_url && (
                        <img src={settings.favicon_url} alt="Favicon" className="w-8 h-8 object-contain mb-3" />
                      )}
                      <div className="flex gap-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => openGallery('favicon_url')}
                          className="flex-1"
                        >
                          <ImageIcon className="w-4 h-4 mr-2" />
                          Choose from Library
                        </Button>
                        <label className="flex-1">
                          <Button
                            type="button"
                            variant="outline"
                            disabled={uploading}
                            className="w-full"
                            onClick={() => document.getElementById('favicon-upload').click()}
                          >
                            <Upload className="w-4 h-4 mr-2" />
                            {uploading ? 'Uploading...' : 'Upload New'}
                          </Button>
                          <Input
                            id="favicon-upload"
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(e, 'favicon_url')}
                            disabled={uploading}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Save Button */}
              <div className="flex justify-end items-center gap-4">
                {showBrandingSuccess && (
                  <div className="flex items-center gap-2 text-green-600 font-medium">
                    <CheckCircle2 className="w-5 h-5" />
                    Changes saved successfully!
                  </div>
                )}
                <Button
                  onClick={saveAllBranding}
                  disabled={saving || Object.keys(brandingChanges).length === 0}
                  className="bg-blue-900 hover:bg-blue-800"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save All Changes
                    </>
                  )}
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* SEO */}
          <TabsContent value="seo">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5" />
                  SEO Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Site Title</Label>
                  <Input
                    defaultValue={settings.seo_title || 'FGM Academy - Christian Leadership Training'}
                    onBlur={(e) => saveSetting('seo_title', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Meta Description</Label>
                  <Textarea
                    rows={3}
                    defaultValue={settings.seo_description || 'Empowering believers to walk in their identity in Christ'}
                    onBlur={(e) => saveSetting('seo_description', e.target.value)}
                  />
                </div>
                <div>
                  <Label>Keywords (comma separated)</Label>
                  <Input
                    defaultValue={settings.seo_keywords || 'Christian education, discipleship, kingdom training'}
                    onBlur={(e) => saveSetting('seo_keywords', e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <ImageGalleryDialog
        isOpen={showGallery}
        onClose={() => setShowGallery(false)}
        onSelect={handleImageSelect}
      />
    </div>
  );
}