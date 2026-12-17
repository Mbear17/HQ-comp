const InsDef3003 = {
    template:/* html */ `
    <div>
    <app-area-title>住宿及补助</app-area-title>
    <div class="fr" v-if="!detail">
        <el-button type="primary" size="mini" round plain title="住宿及补贴标准" @click="$refs.standardDialog.isShowStandard = true">住宿及补贴标准</el-button>
        <el-button v-show="!edit" type="primary" size="mini" round plain title="编辑" icon="el-icon-edit" @click="showEdit()" :disabled="tableData.length === 0">编辑</el-button>
        <el-button v-show="edit" type="primary" size="mini" round plain title="保存" icon="el-icon-check" @click="saveEdit('save')">保存</el-button>
        <el-button type="primary" size="mini" round plain title="添加" icon="el-icon-plus" @click="addDialog()">添加</el-button>
    </div>
    <datacheck-alert :msg="datacheck_msg" v-if="!detail">
        <div v-if="showOverFlag === 'T'" style="margin-top: 8px;">
            <el-checkbox v-model="overFlag" true-label="T" false-label="F" @change="overFlag_change()">我确认相关差旅标准</el-checkbox>
        </div>
    </datacheck-alert>
    <el-form class="ml10" :inline="true" label-position="left" size="mini" v-if="!detail">
        <el-form-item>
            <el-checkbox v-model="arrang_flag" true-label="1" false-label="0" @change="arrang_flag_change()">统一安排</el-checkbox>
        </el-form-item>
        <el-form-item label="学生补助:">
            <el-radio-group v-model="stustd_flag" @change="stustd_flag_change()">
                <el-radio label="1">全额</el-radio>
                <el-radio label="2">减半</el-radio>
                <el-radio label="3">按差旅办法</el-radio>
            </el-radio-group>
        </el-form-item>
    </el-form>
    <el-table
        :data="tableData"
        class="common"
        border stripe
        row-key="ord"
        default-expand-all
        :tree-props="{children: 'children'}"
        :show-summary="true"
        :summary-method="getSummary"
        summary-text="合计"
    >
      <el-table-column label="出差人员" min-width="170" align="center" fixed="left">
        <template slot-scope="scope">
          <el-select v-show="edit" v-model="scope.row.traveller_uid" placeholder="请选择出差人员" size="small" style="width: 100%;">
              <el-option
                  v-for="item in personOptions"
                  :key="item.traveller_uid"
                  :label="item.traveller_uid + '-' + item.traveller_name"
                  :value="item.traveller_uid">
              </el-option>
          </el-select>
          <el-tag v-show="!edit" :type="scope.row.traveller_cnt === '0' ? 'info' : ''" size="small">{{ formatName(scope.row.traveller_uid) }}</el-tag>
          <el-select v-show="edit" v-model="scope.row.partner_uid" placeholder="请选择同住人（可多选）" multiple  size="small" style="width: 100%; margin-top: 3px;">
              <el-option
                  v-for="item in personOptions"
                  :key="item.traveller_uid"
                  :label="item.traveller_uid + '-' + item.traveller_name"
                  :value="item.traveller_uid"
                  :disabled="item.traveller_uid === scope.row.traveller_uid">
              </el-option>
          </el-select>
          <el-tag v-show="!edit && scope.row.partner_uid.length > 0" type="info" size="small">+{{ scope.row.partner_uid.length }}人同住</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="差标等级" min-width="90" :show-overflow-tooltip="true" align="center">
        <template slot-scope="scope">
          <el-select v-show="edit" v-model="scope.row.room_stdlevel" placeholder="请选择" size="small" style="width: 100%;" @change="site_destcityChange(scope.row)">
              <el-option
                  v-for="item in stdlevels"
                  :key="item.level_no"
                  :label="item.level_name"
                  :value="item.level_no">
              </el-option>
          </el-select>
          <span v-show="!edit">{{ stdlevels.find(item => item.level_no === scope.row.room_stdlevel)?.level_name }}</span>
        </template>
      </el-table-column>
<!--      <el-table-column label="同住人" min-width="260" align="center">-->
<!--        <template slot-scope="scope">-->
<!--          <el-select v-show="edit && !scope.row.parent_ord" v-model="scope.row.partner_uid" placeholder="请选择同住人（可多选）" multiple size="small" @change="co_resident_name_change($event, scope)" @remove-tag="removeCoResidentTag($event, scope)" style="width: 100%;">-->
<!--              <el-option-->
<!--                  v-for="item in personOptions"-->
<!--                  :key="item.traveller_uid"-->
<!--                  :label="item.traveller_uid + '-' + item.traveller_name"-->
<!--                  :value="item.traveller_name"-->
<!--                  :disabled="item.traveller_name === scope.row.traveller_name">-->
<!--              </el-option>-->
<!--          </el-select>-->
<!--          <el-tag v-show="!edit" type="info" size="small" v-for="item in scope.row.partner_uid">{{ formatName(item) }}</el-tag>-->
<!--        </template>-->
<!--      </el-table-column>-->
      <el-table-column prop="std_ord" label="省市" min-width="150" align="center">
        <template slot-scope="scope">
          <el-cascader
              v-show="edit && scope.row.traveller_cnt !== '0'"
              v-model="scope.row.std_ord"
              :options="cityOptions"
              :props="{ emitPath: false }"
              @change="std_ord_change(scope)"
              placeholder="请选择城市"
              size="small"
              clearable
              filterable>
          </el-cascader>
          <span v-show="!edit || scope.row.traveller_cnt === '0'">{{ (cityOptions.find(item => item.children?.some(c => c.value === scope.row.std_ord))?.label||'') + ' ' + (cityOptions.find(item => item.children?.some(c => c.value === scope.row.std_ord))?.children.find(c => c.value === scope.row.std_ord)?.label||'') }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="stay_date" label="入住日期" min-width="130" align="center">
        <template slot-scope="scope">
            <el-date-picker
                v-show="edit && scope.row.traveller_cnt !== '0'"
                v-model="scope.row.stay_date"
                type="date"
                size="small"
                placeholder="选择日期"
                format="yyyy-MM-dd"
                value-format="yyyy-MM-dd"
                @change="stay_date_change(scope)"
                style="width: 135px;"
            >
            </el-date-picker>
            <span v-show="!edit || scope.row.traveller_cnt === '0'">{{ scope.row.stay_date }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="stay_days" label="住宿天数" min-width="65" align="center">
        <template slot-scope="scope">
            <el-input v-show="edit && scope.row.traveller_cnt !== '0'" v-model="scope.row.stay_days" placeholder="" size="small" style="width: 100%;"></el-input>
            <span v-show="!edit || scope.row.traveller_cnt === '0'">{{ scope.row.stay_days }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="stay_days" label="行程天数" min-width="65" align="center">
        <template slot-scope="scope">
            <el-input v-show="edit && scope.row.traveller_cnt !== '0'" v-model="scope.row.travel_days" placeholder="" size="small" style="width: 100%;"></el-input>
            <span v-show="!edit || scope.row.traveller_cnt === '0'">{{ scope.row.travel_days }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="hot_period" label="旺季期间" min-width="65" align="center"></el-table-column>
      <el-table-column prop="std_hotel" label="住宿费标准" min-width="85" align="right">
        <template slot-scope="scope">
          {{ formatCurrency(scope.row.stay_days > 0 ? Math.floor((Number(scope.row.std_hotelsum) || 0) / Number(scope.row.stay_days)) : 0) }}<br>
          {{ formatCurrency(scope.row.std_hotelsum) }}
        </template>
      </el-table-column>
      <el-table-column prop="cost_hotel" label="住宿实报金额" min-width="100" align="right">
        <template slot-scope="scope">
            <el-input v-show="edit && scope.row.traveller_cnt !== '0'" v-model="scope.row.cost_hotel" placeholder="请输入" size="small" style="width: 100%;"></el-input>
            <span v-show="!edit || scope.row.traveller_cnt === '0'">{{ formatCurrency(scope.row.cost_hotel) }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="std_meals" label="伙食补贴标准" min-width="85" align="right">
        <template slot-scope="scope">
          {{ formatCurrency(scope.row.std_meals) }}
        </template>
      </el-table-column>
      <el-table-column prop="cost_meals" label="伙食补贴实报" min-width="100" align="right">
        <template slot-scope="scope">
            <el-input v-show="edit" v-model="scope.row.cost_meals" placeholder="请输入" size="small" style="width: 100%;"></el-input>
            <span v-show="!edit">{{ formatCurrency(scope.row.cost_meals) }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="std_traffic" label="交通补贴标准" min-width="85" align="right">
        <template slot-scope="scope">
          {{ formatCurrency(scope.row.std_traffic) }}
        </template>
      </el-table-column>
      <el-table-column prop="cost_traffic" label="交通补贴实报" min-width="100" align="right">
        <template slot-scope="scope">
            <el-input v-show="edit" v-model="scope.row.cost_traffic" placeholder="请输入" size="small" style="width: 100%;"></el-input>
            <span v-show="!edit">{{ formatCurrency(scope.row.cost_traffic) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="60" align="center" fixed="right" v-if="!detail">
        <template slot-scope="scope">
<!--            <el-button size="mini" class="disib setting_btn btn_noboder" title="编辑" @click="handleEdit(scope.row)">-->
<!--                <i class="i_edit_light"></i>-->
<!--            </el-button>        -->
            <el-button size="mini" class="disib setting_btn btn_noboder" title="删除" @click="deleteRowByIndex(scope)">
                <i class="i_del_light"></i>
            </el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-divider v-if="divider"></el-divider>
    
    <el-dialog
            :close-on-click-modal="false"
            @close="clearAddForm"
            title="添加住宿行程"
            :visible.sync="dialog_add"
            class="w_center"
            width="420px">
        <el-form ref="add_form" :model="add_form" label-width="80px">
          <el-form-item label="出差人员">
            <el-select v-model="add_form.traveller_uids" placeholder="请选择出差人员（可多选）" multiple size="small" style="width: 300px;">
              <el-option
                  v-for="item in personOptions"
                  :key="item.traveller_uid"
                  :label="item.traveller_uid + '-' + item.traveller_name"
                  :value="item.traveller_uid">
              </el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="省市">
            <el-cascader
              v-model="add_form.std_ord"
              :options="cityOptions"
              :props="{ emitPath: false }"
              placeholder="请选择城市"
              size="small"
              clearable
              filterable
              style="width: 300px;">
            </el-cascader>
          </el-form-item>
          <el-form-item label="入住日期">
            <el-date-picker
                v-model="add_form.stay_date"
                type="date"
                size="small"
                placeholder="选择日期"
                format="yyyy-MM-dd"
                value-format="yyyy-MM-dd"
                style="width: 300px;"
            >
            </el-date-picker>
          </el-form-item>
          <el-form-item label="住宿天数">
            <el-input v-model="add_form.stay_days" placeholder="请输入" size="small" style="width: 300px;"></el-input>
          </el-form-item>
          <el-form-item label="行程天数">
            <el-input v-model="add_form.travel_days" placeholder="请输入" size="small" style="width: 300px;"></el-input>
          </el-form-item>
        </el-form>
        <span slot="footer" class="dialog-footer">
            <el-button type="primary" size="medium" @click="addSubmit()" plain round>确认</el-button>
        </span>
    </el-dialog>
    <expense-apply-travelStandard21 ref="standardDialog"></expense-apply-travelStandard21>
  </div>
    `,
    props: {
        detail: {
            type: Boolean,
            default: false
        },
        apply_id: {
            type: String,
            default: ''
        },
        datacheck_msg: {
            type: String,
            default: ''
        },
        divider: {
            type: Boolean,
            default: true
        }
    },
    components: {
        'app-area-title': AppAreaTitle,
        'expense-apply-travelStandard21': ExpenseApplyTravelStandard21,
        'datacheck-alert': DatacheckAlert,
    },
    data() {
        return {
            arrang_flag: '0',
            stustd_flag: '0',
            edit: false,
            tableData:[],
            personOptions: [],
            stdlevels: [],
            cityOptions: [],
            travelStds: [],
            expendDefs: [],
            showOverFlag: 'F',
            overFlag: 'F',

            dialog_add: false,
            add_form: {
                traveller_uids: [],
                std_ord: '',
                stay_date: '',
                stay_days: '',
                travel_days: '',
            },

            totalStdHotel: 0,     // 住宿费标准合计
            totalStdMeals: 0,     // 伙食补贴标准合计
            totalStdTraffic: 0,   // 交通补贴标准合计
            totalCostHotel: 0,    // 住宿费实报合计
            totalCostMeals: 0,    // 伙食实报合计
            totalCostTraffic: 0,  // 交通实报合计
            grandTotal: 0,        // 总合计
        };
    },
    created() {
        if (this.detail) {
            this.query_load_TravelV2Hotel()
            this.hotel_filter()
            this.city_filter()
        } else {
            this.hotel_filter()
            this.city_filter()
            this.hotel_load()
            // this.expend_load()
        }
    },
    computed: {
        formatName() {
            return (travellerName) => {
                // 根据姓名查找对象
                const traveller = this.personOptions.find(item => item.traveller_uid === travellerName);
                // 返回 uid + 姓名
                return traveller ? `${traveller.traveller_uid}-${traveller.traveller_name}` : '';
            };
        },
    },
    methods: {
        // 加载组件信息函数名固定为load
        load() {
            console.log('load');
            this.hotel_filter()
            this.city_filter()
            this.hotel_load()
            // this.expend_load()
        },
        // 保存组件信息函数名固定为save(如果有)
        save() {
            console.log('save');
            this.saveEdit()
        },
        // 告诉父组件需要刷新，写法固定
        callParentFunc() {
            console.log('reload')
            this.$emit("re-load", "");
        },


        hotel_filter(callback) {
            this.tableLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'hotel_loadFilter',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.personOptions = res.objectMap.teamdtls.map(function format(item) {
                        return {
                            traveller_name: item.traveller_name,
                            traveller_uid: item.traveller_uid
                        }
                    });
                    this.stdlevels = res.objectMap.stdlevels || []
                    this.showOverFlag = res.objectMap.showOverFlag || 'F'
                    this.overFlag = res.objectMap.overFlag || 'F'
                    callback && callback()
                } else {
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(function (error) {
                Valert({msg: error});
            });
        },
        transformToCascaderOptions(provMap) {
            // 遍历所有省份，生成级联数组
            return Object.keys(provMap).map(provName => {
                // 获取当前省份下的所有城市列表
                const cityList = provMap[provName];

                // 生成城市子节点
                const children = cityList.map(item => ({
                    value: item.std_ord,  // 城市值
                    label: item.city   // 城市显示名称
                }));

                // 返回省份节点（包含子节点）
                return {
                    value: provName,    // 省份值
                    label: provName,    // 省份显示名称
                    children: children  // 城市子节点
                };
            });
        },
        city_filter(callback) {
            this.tableLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUTravel',
                data: {
                    ajax: true, act: 'tra_init',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.cityOptions = this.transformToCascaderOptions(res.objectMap.provMap)
                    let provCity = [];
                    let provCityMap = {};
                    for (const [key] of Object.entries(res.objectMap.provMap)) {
                        let provOpt = {};
                        provOpt.label = key;
                        provOpt.value = key;
                        provOpt.children = [];
                        provCity.push(provOpt);
                        let ctList = res.objectMap.provMap[key] || [];
                        for (let i = 0; i < ctList.length; i++) {
                            ctList[i].label = ctList[i].city;
                            ctList[i].value = ctList[i].city;
                            provOpt.children.push(ctList[i]);
                        }
                        //
                        provCityMap[key] = toMap(ctList, 'city');
                    }
                    this.$refs.standardDialog.standardization(provCity, provCityMap)
                    this.travelStds = res.objectMap.travelStds
                    callback && callback()
                } else {
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(function (error) {
                Valert({msg: error});
            });
        },
        hotel_load(callback) {
            this.tableLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'hotel_load',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.tableData = res.objectMap.hoteldtls.map(function format(item) {
                        return {
                            ...item, // 展开原有字段
                            partner_uid: JSON.parse(item.partner_uid).map(p => p.traveller_uid),
                        }
                    });
                    if (this.tableData.length > 0) {
                        this.arrang_flag = this.tableData[0].arrang_flag
                        this.stustd_flag = this.tableData[0].stustd_flag || '0'
                    }
                    callback && callback()
                } else {
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(function (error) {
                Valert({msg: error});
            });
        },
        // 查看模式下的load
        query_load_TravelV2Hotel(){
            axios({
                method: "post", url: "/ExpenseApplyUQuery",
                data: {
                    ajax: true, act: "query_load_TravelV2Hotel", applyId: this.apply_id,
                },
            }).then(response => {
                let res = response.data;
                if(res.success){
                    this.tableData = res.objectMap.hoteldtls.map(function format(item) {
                        return {
                            ...item, // 展开原有字段
                            partner_uid: JSON.parse(item.partner_uid).map(p => p.traveller_uid),
                        }
                    });
                }else{
                    Valert({msg:res.message});
                }
            }).catch(error=> {
                Valert({msg:error});
            })
        },
        showEdit() {
            this.edit = true
        },
        add() {
            this.edit = true
            let item = {
                // 唯一必须的
                ord: Date.now().toString(), // 唯一key，必须
                parent_ord: '',
                traveller_name: '',
                partner_uid: [],

                room_stdlevel: '',
                stay_date: '',
                stay_days: '',
                hot_period: '',
                std_ord: '',
                std_hotel: '',
                cost_hotel: '',
                std_meals: '',
                cost_meals: '',
                std_traffic: '',
                cost_traffic: '',

                children: []

            }
            this.tableData.push(item)
        },
        addDialog() {
            this.dialog_add = true
        },
        clearAddForm() {
            this.add_form = {
                traveller_uids: [],
                std_ord: '',
                stay_date: '',
                stay_days: '',
                travel_days: ''
            }
        },
        addSubmit() {
            axios({
                method: "post", url: "/ExpenseApplyUTravelV2",
                data: {
                    ajax: true, act: "hotel_add",
                    traveller_uids: this.add_form.traveller_uids.join(','),
                    std_ord: this.add_form.std_ord,
                    stay_date: this.add_form.stay_date,
                    stay_days: this.add_form.stay_days,
                    travel_days: this.add_form.travel_days
                },
            }).then(response => {
                let res = response.data;
                if(res.success){
                    this.$message({
                        showClose: true,
                        type: 'success',
                        message: '添加成功！'
                    });
                    this.dialog_add = false
                    this.hotel_load()
                }else{
                    Valert({msg:res.message});
                }
            }).catch(error=> {
                Valert({msg:error});
            })
        },
        deleteRowByIndex(scope) {
            this.$confirm(`确定要删除 <b>${scope.row.traveller_name}</b> 这条记录吗？`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
                dangerouslyUseHTMLString: true
            }).then(() => {
                const row = scope.row;

                this.tableData = this.tableData.filter(item => !(item.grp_ord === row.grp_ord && item.grp_id === row.grp_id));

            }).catch(() => {
            }).finally(() => {
                // 非编辑状态删除节点，删除完成后调用保存
                if (this.edit === false) this.saveEdit();
            });

        },
        // co_resident_name_change(selectedNames, scope) {
        //     const currentRow = scope.row;
        //
        //     // 初始化 children
        //     if (!currentRow.children) {
        //         currentRow.children = [];
        //     }
        //
        //     const noRow = currentRow.children.find(child => {
        //         return !currentRow.partner_uid.includes(child.traveller_name);
        //     });
        //     if (currentRow.children && currentRow.children.length && noRow) {
        //         currentRow.children = currentRow.children.filter(
        //             child => child.traveller_name !== noRow.traveller_name
        //         );
        //     }
        //
        //     // 遍历选中的同住人
        //     selectedNames.forEach(name => {
        //         // 去重
        //         const exist = currentRow.children.some(item => item.traveller_name === name);
        //         if (exist) return;
        //
        //         const newRow = {
        //             ...currentRow,
        //             // 唯一必须的
        //             ord: Date.now().toString(), // 唯一key，必须
        //             parent_ord: currentRow.ord,
        //             traveller_name: name,        // 出差人员 = 同住人
        //             partner_uid: [],        // 清空
        //
        //             // 你需要保留的其他基础字段（只留空壳）
        //             std_level: '',
        //             std_hotel: '',
        //             cost_hotel: '',
        //             std_meals: '',
        //             cost_meals: '',
        //             std_traffic: '',
        //             cost_traffic: '',
        //
        //             // 子行一般不需要 children
        //             children: []
        //         };
        //
        //         // 加入子节点
        //         const targetRow = this.tableData.find(item => item.ord === scope.row.ord);
        //         if (targetRow) {
        //             (targetRow.children || (targetRow.children = [])).push(newRow);
        //         }
        //     });
        // },
        site_destcityChange(row) {

            if(!row.room_stdlevel || !row.std_ord) return;

            // 找到匹配的标准
            const std = this.travelStds.find(item => item.std_ord === row.std_ord);

            if (std) {
                // 自动回填 3 个标准
                switch (row.room_stdlevel) {
                    case '1':
                        row.std_hotel = std.hotel_std1 || '';
                        break;
                    case '2':
                        row.std_hotel = std.hotel_std2 || '';
                        break;
                    case '3':
                        row.std_hotel = std.hotel_std2 || '';
                        break;
                    default:
                        row.std_hotel = '';
                }
                row.hot_period = std.hotel_hotdays || ''
                row.std_meals = std.meals_std || '';
                row.std_traffic = std.transport_std || '';
            } else {
                // 没找到则清空
                row.std_hotel = '';
                row.std_meals = '';
                row.std_traffic = '';
            }
        },
        std_ord_change(scope) {
            this.site_destcityChange(scope.row)

            const rootRow = scope.row;

            // 只对根节点生效
            if (!rootRow.parent_ord && rootRow.children && rootRow.children.length) {
                // 同步所有子节点的住宿天数
                rootRow.children.forEach(child => {
                    child.std_ord = rootRow.std_ord;
                    this.site_destcityChange(child)
                });
            }
        },
        stay_date_change(scope) {
            const rootRow = scope.row;

            // 只对根节点生效
            if (!rootRow.parent_ord && rootRow.children && rootRow.children.length) {
                // 同步所有子节点的住宿天数
                rootRow.children.forEach(child => {
                    child.stay_date = rootRow.stay_date;
                });
            }
        },
        stay_days_change(scope) {
            const rootRow = scope.row;

            // 只对根节点生效
            if (!rootRow.parent_ord && rootRow.children && rootRow.children.length) {
                // 同步所有子节点的住宿天数
                rootRow.children.forEach(child => {
                    child.stay_days = rootRow.stay_days;
                });
            }
        },
        removeCoResidentTag(removedName, scope) {
            // 找到根行（只在第一层查找）
            const parentRow = this.tableData.find(item => item.ord === scope.row.ord);

            if (parentRow.children && parentRow.children.length) {
                parentRow.children = parentRow.children.filter(
                    child => child.traveller_name !== removedName
                );
            }
        },

        arrang_flag_change() {
            axios({
                method: "post", url: "/ExpenseApplyUTravelV2",
                data: {
                    ajax: true, act: "hotel_arrang", arrang_flag: this.arrang_flag,
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.hotel_load()
                    // this.busi_save()
                } else {
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(function (error) {
                Valert({msg: error});
            });
        },
        stustd_flag_change() {
            this.tableData.forEach(item => {
                item.stustd_flag = this.stustd_flag
            })
            this.saveEdit()
        },
        overFlag_change() {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'hotel_overstd',
                    overFlag: this.overFlag
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.hotel_filter()
                    this.hotel_load()
                } else {
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(function (error) {
                Valert({msg: error});
            });
        },

        // 保存逻辑
        saveEdit(info) {
            const formData = this.tableData.map(function format(item) {
                const matchedPersons = this.personOptions.filter(opt =>
                    item.partner_uid.includes(opt.traveller_uid)
                );
                return {
                    ...item,
                    partner_uid: JSON.stringify(matchedPersons)
                };
            }.bind(this));
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'hotel_save',
                    formDatas: JSON.stringify(formData)
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    if(info === 'save') {
                        this.$message({
                            showClose: true,
                            type: 'success',
                            message: '住宿及补助保存成功！'
                        });
                    }
                    this.edit = false
                    this.hotel_load()
                    // this.busi_save()
                    this.hotel_datacheck()
                } else {
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(function (error) {
                Valert({msg: error});
            });
        },
        hotel_datacheck() {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'hotel_datacheck'
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.callParentFunc()
                } else {
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(function (error) {
                Valert({msg: error});
            });
        },


// 合计行计算逻辑
        getSummary(param) {
            const { columns, data } = param;
            const sums = [];

            // 递归函数：累加根节点 + 所有子节点
            const calculateTotal = (list) => {
                let hotel = 0;
                let meals = 0;
                let traffic = 0;
                let std_hotelsum = 0;
                let std_meals = 0;
                let std_traffic = 0;

                list.forEach(item => {
                    hotel += Number(item.cost_hotel) || 0;
                    meals += Number(item.cost_meals) || 0;
                    traffic += Number(item.cost_traffic) || 0;

                    // 新增：标准列合计
                    std_hotelsum += Number(item.std_hotelsum) || 0;
                    std_meals += Number(item.std_meals) || 0;
                    std_traffic += Number(item.std_traffic) || 0;

                    // 递归子节点
                    if (item.children && item.children.length) {
                        const childTotal = calculateTotal(item.children);
                        hotel += childTotal.hotel;
                        meals += childTotal.meals;
                        traffic += childTotal.traffic;
                        std_hotelsum += childTotal.std_hotelsum;
                        std_meals += childTotal.std_meals;
                        std_traffic += childTotal.std_traffic;
                    }
                });

                return { hotel, meals, traffic, std_hotelsum, std_meals, std_traffic };
            };

            // 计算所有合计
            const { hotel: hotelTotal, meals: mealsTotal, traffic: trafficTotal, std_hotelsum: stdHotelTotal, std_meals: stdMealsTotal, std_traffic: stdTrafficTotal } = calculateTotal(data);

            this.totalStdHotel = stdHotelTotal;
            this.totalStdMeals = stdMealsTotal;
            this.totalStdTraffic = stdTrafficTotal;
            this.totalCostHotel = hotelTotal;
            this.totalCostMeals = mealsTotal;
            this.totalCostTraffic = trafficTotal;
            this.grandTotal = hotelTotal + mealsTotal + trafficTotal;

            columns.forEach((column, index) => {
                if (index === 0) {
                    const grandTotal = hotelTotal + mealsTotal + trafficTotal;
                    sums[index] = '实报合计：' + formatCurrency(grandTotal) + '元';
                }
                else if (index === 7) { // 住宿费标准
                    sums[index] = formatCurrency(stdHotelTotal);
                }
                else if (index === 8) { // 住宿费实报金额
                    sums[index] = formatCurrency(hotelTotal);
                }
                else if (index === 9) { // 伙食补贴标准
                    sums[index] = formatCurrency(stdMealsTotal);
                }
                else if (index === 10) { // 伙食实报金额
                    sums[index] = formatCurrency(mealsTotal);
                }
                else if (index === 11) { // 交通补贴标准
                    sums[index] = formatCurrency(stdTrafficTotal);
                }
                else if (index === 12) { // 交通实报金额
                    sums[index] = formatCurrency(trafficTotal);
                }
                else {
                    sums[index] = '';
                }
            });

            return sums;
        },

        // 业务保存逻辑
        expend_load() {
            axios({
                method: "post", url: "/ExpenseApplyUTravelV2",
                data: {
                    ajax: true, act: "expend_load", amt_dealtypes: '2021,2022,2023',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.expendDefs = res.objectMap.expendDefs
                } else {
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(function (error) {
                Valert({msg: error});
            });
        },

        busi_save() {
            const result = {};
            const codes = [];

            this.expendDefs.forEach(item => {
                const code = item.expend_code;
                let amt = '0';

                // 自动匹配金额
                if (code === '21-2001') amt = String(this.totalCostHotel);
                if (code === '21-2002') amt = String(this.totalCostMeals);
                if (code === '21-2003') amt = String(this.totalCostTraffic);

                result[`amt${code}`] = amt;
                result[`open${code}`] = 'T';
                codes.push(code);
            });

            result.busiCodes = codes.join(',');
            axios({
                method: "post", url: "/ExpenseApplyUInsV2",
                data: {
                    ajax: true, act: "busi_save", formDatas: JSON.stringify(result)
                },
            }).then(response => {
                let res = response.data;
                if(res.success){
                    axios({
                        method: 'post', url: '/ExpenseApply',
                        data: {
                            ajax: true, act: 'car_save', formDatas: JSON.stringify(result),
                        },
                        loading:{ target:".form_car"}
                    }).then(response => {
                        let resp = response.data;
                        if(resp.success){

                        }else{
                            Valert({msg: resp.message});
                        }
                    }).catch((error)=>{
                        Valert({msg: error});
                    });
                } else {
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(function (error) {
                Valert({msg: error});
            });
        },

    }
};