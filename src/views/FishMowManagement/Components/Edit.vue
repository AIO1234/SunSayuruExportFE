<template>
  <b-form @submit.prevent="submitForm">
    <validation-observer ref="fishMowValidation">
      <b-row>
        <b-col md="6" class="mb-1">
          <b-form-group label="Supplier*" label-class="form_label_class">
            <validation-provider name="Supplier" rules="required" v-slot="{ errors }">
              <v-select v-model="form.suplier_id" :options="supliers" label="name" :reduce="(suplier) => suplier.id" placeholder="Select Supplier" />
              <span class="text-danger">{{ errors[0] }}</span>
            </validation-provider>
          </b-form-group>
        </b-col>
        <b-col md="6" class="mb-1">
          <b-form-group label="Seafood Type*" label-class="form_label_class">
            <validation-provider name="Seafood Type" rules="required" v-slot="{ errors }">
              <b-form-select v-model="form.seafood_type" :options="seafoodTypes" />
              <span class="text-danger">{{ errors[0] }}</span>
            </validation-provider>
          </b-form-group>
        </b-col>
        <b-col md="6" class="mb-1">
          <b-form-group label="Full Fish Weight (g)" label-class="form_label_class">
            <b-form-input v-model.number="form.full_fish_weight" type="number" min="0" max="99999999" step="1" placeholder="Optional" />
          </b-form-group>
        </b-col>
        <b-col md="6" class="mb-1">
          <b-form-group label="Gender*" label-class="form_label_class">
            <validation-provider name="Gender" rules="required" v-slot="{ errors }">
              <b-form-select v-model="form.gender" :options="genders" />
              <span class="text-danger">{{ errors[0] }}</span>
            </validation-provider>
          </b-form-group>
        </b-col>
        <b-col md="6" class="mb-1">
          <b-form-group label="Grading*" label-class="form_label_class">
            <validation-provider name="Grading" rules="required" v-slot="{ errors }">
              <b-form-select v-model="form.grading" :options="gradings" />
              <span class="text-danger">{{ errors[0] }}</span>
            </validation-provider>
          </b-form-group>
        </b-col>
        <b-col md="6" class="mb-1">
          <b-form-group label="Weight(g)*" label-class="form_label_class">
            <validation-provider name="Weight" rules="required|integer" v-slot="{ errors }">
              <b-form-input v-model.number="form.weight" type="number" min="0" max="99999999" step="1" placeholder="Enter weight" />
              <span class="text-danger">{{ errors[0] }}</span>
            </validation-provider>
          </b-form-group>
        </b-col>
        <b-col md="6" class="mb-1">
          <b-form-group label="Number Of Pieces*" label-for="fish-mow-pieces" label-class="form_label_class">
            <validation-provider name="Number Of Pieces" rules="required|integer" v-slot="{ errors }">
              <b-form-input
                id="fish-mow-pieces"
                v-model="form.number_of_pieces"
                type="number"
                min="1"
                step="1"
                placeholder="Enter number of pieces"
              />
              <span class="text-danger">{{ errors[0] }}</span>
            </validation-provider>
          </b-form-group>
        </b-col>
        <b-col md="6" class="mb-1">
          <b-form-group label="Unit Price*" label-class="form_label_class">
            <validation-provider name="Unit Price" rules="required" v-slot="{ errors }">
              <b-form-input v-model="form.unit_price" type="number" min="0" step="any" placeholder="Enter unit price" />
              <span class="text-danger">{{ errors[0] }}</span>
            </validation-provider>
          </b-form-group>
        </b-col>
        <b-col md="6" class="mb-1">
          <b-form-group :label="requiresQuality ? 'Quality*' : 'Quality'" label-for="fish-mow-quality" label-class="form_label_class">
            <validation-provider name="Quality" :rules="requiresQuality ? 'required' : ''" v-slot="{ errors }">
              <b-form-select id="fish-mow-quality" v-model="form.quality" :options="qualities" />
              <span class="text-danger">{{ errors[0] }}</span>
            </validation-provider>
          </b-form-group>
        </b-col>
        <b-col md="6" class="mb-1">
          <b-form-group label="Status*" label-class="form_label_class">
            <b-form-select v-model="form.status" :options="statuses" />
          </b-form-group>
        </b-col>
        <b-col md="12" class="mb-1 text-center">
          <div v-if="submitError" class="alert alert-danger" role="alert">
            {{ submitError }}
          </div>
          <b-button
            type="submit"
            variant="none"
            class="form_submit_button"
            :disabled="isSubmitting"
          >
            <span class="button_text_styles">{{ isSubmitting ? "Saving..." : submitLabel }}</span>
          </b-button>
        </b-col>
      </b-row>
    </validation-observer>
  </b-form>
</template>

<script>
import { BButton, BCol, BForm, BFormGroup, BFormInput, BFormSelect, BRow } from "bootstrap-vue";
import vSelect from "vue-select";
import { ValidationObserver, ValidationProvider } from "vee-validate";
import "@validations";
import suplierApi from "@/Api/Modules/supliers";
import fishMowApi from "@/Api/Modules/fishmow";

const DEFAULT_NUMBER_OF_PIECES = 1;

export default {
  name: "FishMowForm",
  components: { BButton, BCol, BForm, BFormGroup, BFormInput, BFormSelect, BRow, ValidationObserver, ValidationProvider, vSelect },
  props: {
    record: {
      type: Object,
      default: null,
    },
  },
  data() {
    const form = {
      suplier_id: null,
      seafood_type: null,
      full_fish_weight: null,
      gender: null,
      grading: null,
      weight: null,
      number_of_pieces: DEFAULT_NUMBER_OF_PIECES,
      unit_price: null,
      quality: null,
      status: "Not Dry",
    };

    if (this.record) {
      Object.keys(form).forEach((key) => {
        if (this.record[key] !== undefined) form[key] = this.record[key];
      });
    }

    return {
      supliers: this.record && this.record.supplier ? [this.record.supplier] : [],
      isSubmitting: false,
      submitError: "",
      seafoodTypes: [{ value: null, text: "Select Seafood Type" }, "Datina Fish Maw", "Croacker Fish Maw"],
      genders: [{ value: null, text: "Select Gender" }, "Male", "Female"],
      gradings: [{ value: null, text: "Select Grading" }, "5g down", "5g-25g", "25g-50g", "50g-75g", "75g-100g", "100g up"],
      qualities: [
        { value: null, text: "Select Quality", disabled: true },
        "Damaged",
        "B",
      ],
      statuses: [form.status],
      form,
    };
  },
  computed: {
    requiresQuality() {
      return !this.record || Boolean(this.record.quality);
    },

    submitLabel() {
      return this.record ? "Save Changes" : "Create";
    },
  },
  async created() {
    await this.getSupliers();
  },
  methods: {
    resetNumberOfPieces() {
      this.form.number_of_pieces = DEFAULT_NUMBER_OF_PIECES;
    },

    async getSupliers() {
      try {
        const response = await suplierApi.allSupliers();
        this.supliers = response.data.data || response.data;
      } catch (error) {
        // Keep the current supplier available if the full list cannot be loaded.
      }
    },
    async submitForm() {
      if (this.isSubmitting) return;

      this.isSubmitting = true;
      this.submitError = "";
      this.$emit("saving", true);

      try {
        if (!(await this.$refs.fishMowValidation.validate())) return;

        const payload = {
          ...this.form,
          full_fish_weight: this.form.full_fish_weight === "" ? null : this.form.full_fish_weight,
        };
        const { data } = this.record
          ? await fishMowApi.updateFishMow(this.record.id, payload)
          : await fishMowApi.storeFishMow(payload);
        this.$emit("saved", data.data);
        this.$emit("close");
      } catch (error) {
        const response = error.response && error.response.data;
        this.submitError =
          (error.response && error.response.status === 422 && response && response.message) ||
          "Could not save the Fish Mow record. Please try again.";
      } finally {
        this.isSubmitting = false;
        this.$emit("saving", false);
      }
    },
  },
};
</script>

<style lang="scss">
@import "@core/scss/vue/libs/vue-select.scss";
</style>
