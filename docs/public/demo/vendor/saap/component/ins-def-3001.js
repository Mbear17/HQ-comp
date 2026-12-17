const InsDef3001_ustb = {
    template:`
    <div ondragenter="{event.preventDefault();event.dataTransfer.dropEffect = 'move';}">
        <app-area-title>出差人员列表</app-area-title>
        <div class="fr" v-if="!detail">
            <el-button v-show="!edit" type="primary" size="mini" round plain title="编辑" icon="el-icon-edit" @click="edit = true" :disabled="tableData.length === 0">编辑</el-button>
            <el-button v-show="edit" type="primary" size="mini" round plain title="保存" icon="el-icon-check" @click="staff_edit_save()">保存</el-button>
            <el-button type="primary" size="mini" round plain title="添加" icon="el-icon-plus" @click="addStaff()">添加</el-button>
        </div>
        <datacheck-alert :msg="datacheck_msg"></datacheck-alert>
        <el-descriptions class="mb10" label-class-name="my-label" content-class-name="my-content" :column="3" border>
            <el-descriptions-item label="行程起始日">
                <el-date-picker
                    v-show="edit"
                    v-model="form.date_departure"
                    type="date"
                    size="medium"
                    placeholder="选择日期"
                    format="yyyy-MM-dd"
                    value-format="yyyy-MM-dd"
                    :picker-options="datepickerOptions"
                    @change="formChange"
                >
                </el-date-picker>
                <span v-show="!edit">{{ form.date_departure }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="行程结束日">
                <el-date-picker
                    v-show="edit"
                    v-model="form.date_return"
                    type="date"
                    size="medium"
                    placeholder="选择日期"
                    format="yyyy-MM-dd"
                    value-format="yyyy-MM-dd"
                    :picker-options="datepickerOptions"
                    @change="formChange"
                >
                </el-date-picker>
                <span v-show="!edit">{{ form.date_return }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="目的地城市" v-if="abroad === 'F'">
                <el-cascader
                    v-show="edit"
                    v-model="form.std_ord"
                    :options="cityOptions"
                    :props="{ emitPath: false }"
                    @change="formChange"
                    placeholder="请选择城市"
                    size="medium"
                    clearable
                    filterable>
                </el-cascader>
                <span v-show="!edit">{{ (cityOptions.find(item => item.children?.some(c => c.value === form.std_ord))?.label||'') + ' ' + (cityOptions.find(item => item.children?.some(c => c.value === form.std_ord))?.children.find(c => c.value === form.std_ord)?.label||'') }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="目的地城市" v-if="abroad === 'T'">
                <el-input v-show="edit" v-model="form.std_ord" placeholder="请输入" size="medium"></el-input>
                <span v-show="!edit">{{ form.std_ord }}</span>
            </el-descriptions-item>
        </el-descriptions>
        <el-table
                v-loading="tableLoading"
                :data="tableData"
                class="common"
                stripe border
                style="width: 100%"
                row-class-name="drag-row"
        >
            <el-table-column label="排序" width="60" align="center" :show-overflow-tooltip="true" :resizable="false" v-if="!detail">
                <template slot-scope="scope">
                    <i class="icon iconfont icon-dragsort drag-icon"></i>
                </template>
            </el-table-column>
            <el-table-column type="index" align="center" width="60" label="序号" :resizable="false"></el-table-column>
            <el-table-column label="出差人员" align="left" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    {{ scope.row.traveller_uid }}-{{ scope.row.traveller_name }}
                </template>
            </el-table-column>
            <el-table-column prop="traveller_type" label="职级/类别" align="center" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    <el-input v-show="edit" v-model="scope.row.traveller_type" placeholder="请输入" size="small"></el-input>
                    <span v-show="!edit">{{ scope.row.traveller_type }}</span>
                </template>
            </el-table-column>
            <el-table-column prop="traveller_title" label="职称" align="center" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    <el-input v-show="edit" v-model="scope.row.traveller_title" placeholder="请输入" size="small"></el-input>
                    <span v-show="!edit">{{ scope.row.traveller_title }}</span>
                </template>
            </el-table-column>
            <el-table-column label="差标等级" min-width="90" :show-overflow-tooltip="true" align="center">
              <template slot-scope="scope">
                <el-select v-show="edit" v-model="scope.row.room_stdlevel" placeholder="请选择" size="small">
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
            <el-table-column
                v-if="!detail"
                label="操作"
                :resizable="false"
                width="80"
                align="center"
                fixed="right">
                <template slot-scope="scope">
						<el-button size="mini" class="setting_btn btn_noboder" title="删除" @click="deleteStaff(scope.row)">
							<i class="i_del_light"></i>
						</el-button>
                </template>
            </el-table-column>
        </el-table>
        <!--添加-->
        <expense-apply-travel-staff ref="staffDialog" @add-staff="travelAddStaff"></expense-apply-travel-staff>
        <el-divider v-if="divider"></el-divider>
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
        abroad: {
            type: String,
            default: 'F'
        },
        data_check: {
            type: Boolean,
            default: true
        },
        divider: {
            type: Boolean,
            default: true
        },
    },
    components: {
        'app-area-title': AppAreaTitle,
        'expense-apply-travel-staff': ExpenseApplyTravelStaffNew,
        'datacheck-alert': DatacheckAlert,
    },
    data() {
        return {
            edit: false,
            tableData: [],
            tableLoading: false,
            form: {
                date_departure: '',
                date_return: '',
                std_ord: '',
            },
            stdlevels: [],
            cityOptions: [],
            type_options: [{
                value: '校领导',
                label: '校领导'
            }, {
                value: '一般在职人员',
                label: '一般在职人员'
            }, {
                value: '学生',
                label: '学生'
            }, {
                value: '退休人员',
                label: '退休人员'
            }, {
                value: '外单位人员',
                label: '外单位人员'
            }],
            title_options: [{
                value: '二级教授及以上',
                label: '二级教授及以上'
            }, {
                value: '三、四级教授',
                label: '三、四级教授'
            }, {
                value: '其他',
                label: '其他'
            }],
            saveStaffData: [],
            draggingIndex: null,// 当前正在拖拽的行索引

            datepickerOptions: {
                // disabledDate(time) {
                //     return time.getTime() < Date.now()
                // },
                shortcuts: [
                    {
                        text: '半年后',
                        onClick(picker) {
                            const date = new Date()
                            date.setTime(date.getTime() + 3600 * 1000 * 24 * 365 / 2)
                            picker.$emit('pick', date)
                        }
                    },
                    {
                        text: '一年后',
                        onClick(picker) {
                            const date = new Date()
                            date.setTime(date.getTime() + 3600 * 1000 * 24 * 365)
                            picker.$emit('pick', date)
                        }
                    },
                    {
                        text: '两年后',
                        onClick(picker) {
                            const date = new Date()
                            date.setTime(date.getTime() + 3600 * 1000 * 24 * 365 * 2)
                            picker.$emit('pick', date)
                        }
                    }
                ]
            },
        };
    },
    created() {
        if (this.detail) {
            this.hotel_filter()
            this.query_load_TravelV2Staff()
            this.city_filter()
        } else {
            this.hotel_filter()
            this.staff_load()
            this.city_filter()
        }
    },
    methods: {
        // 加载组件信息函数名固定为load
        load() {
            console.log('load');
            this.hotel_filter()
            this.city_filter()
            this.staff_load()
        },
        // 保存组件信息函数名固定为save(如果有)
        save() {
            console.log('save');
            this.staff_edit_save()
        },
        // 告诉父组件需要刷新，写法固定
        callParentFunc() {
            this.$emit("re-load", "");
        },

        hotel_filter(callback) {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'hotel_loadFilter',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.stdlevels = res.objectMap.stdlevels || []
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
            axios({
                method: 'post', url: '/ExpenseApplyUTravel',
                data: {
                    ajax: true, act: 'tra_init',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.cityOptions = this.transformToCascaderOptions(res.objectMap.provMap)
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

        staff_load(callback) {
            this.tableLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'staff_load',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.tableData = res.objectMap.teamdtls
                    if (res.objectMap.teamdtls.length > 0) {
                        this.form.date_departure = res.objectMap.teamdtls[0].date_departure
                        this.form.date_return = res.objectMap.teamdtls[0].date_return
                        this.form.std_ord = res.objectMap.teamdtls[0].std_ord
                    } else {
                        this.form.date_departure = ''
                        this.form.date_return = ''
                        this.form.std_ord = ''
                    }
                    for (let i = 0; i < this.tableData.length; i++) {
                        if (this.tableData[i].date_departure === '')
                            this.tableData[i].date_departure = this.form.date_departure
                        if (this.tableData[i].date_return === '')
                            this.tableData[i].date_return = this.form.date_return
                        if (this.tableData[i].std_ord === '')
                            this.tableData[i].std_ord = this.form.std_ord
                    }
                    this.tableLoading = false
                    this.$nextTick(() => {
                        this.addDragEvents()
                    });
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
        query_load_TravelV2Staff(){
            this.tableLoading = true
            axios({
                method: "post", url: "/ExpenseApplyUQuery",
                data: {
                    ajax: true, act: "query_load_TravelV2Staff", applyId: this.apply_id,
                },
            }).then(response => {
                let res = response.data;
                if(res.success){
                    this.tableData = res.objectMap.teamdtls
                    if (res.objectMap.teamdtls.length > 0) {
                        this.form.date_departure = res.objectMap.teamdtls[0].date_departure
                        this.form.date_return = res.objectMap.teamdtls[0].date_return
                        this.form.std_ord = res.objectMap.teamdtls[0].std_ord
                    }
                    this.tableLoading = false
                }else{
                    Valert({msg:res.message});
                }
            }).catch(error=> {
                Valert({msg:error});
            })
        },
        deleteStaff(row) {
            this.$confirm(`确定要删除 <b>${row.traveller_uid} - ${row.traveller_name}</b> 这条记录吗？`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
                dangerouslyUseHTMLString: true
            }).then(() => {
                axios({
                    method: 'post', url: '/ExpenseApplyUTravelV2',
                    data: {
                        ajax: true, act: 'staff_del',
                        apply_id: row.apply_id,
                        ord: row.ord,
                    },
                }).then(response => {
                    let res = response.data;
                    if (res.success) {
                        this.staff_load()
                        this.callParentFunc()
                        this.$message({
                            showClose: true,
                            type: 'success',
                            message: '删除成功！'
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
            }).catch(() => {});
        },
        addStaff(){
            this.$refs.staffDialog.isShowWindow = true
        },
        travelAddStaff(data){
            console.log(data)
            this.saveStaffData = []
            let len = this.tableData.length
            for (let i = 0; i < data.length; i++) {
                let user = data[i]
                let staff = {}
                staff.dtl = []
                this.curOrd += 100
                staff.name = user.name
                staff.ord = this.curOrd
                staff.uni_no = user.uni_no
                if(staff.uni_no === undefined){
                    staff.uni_no = '*' + staff.ord
                }
                staff.ditto_flag = (len + i) > 0 ? 'T'  :'F'
                this.saveStaffData.push(staff)
            }
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'staff_add', isEdit: false, formDatas: JSON.stringify(this.saveStaffData)
                },
            }).then(response => {
                let resp = response.data
                if(resp.success){
                    //重新加载差旅信息
                    this.staff_load()
                    this.saveStaffData = []
                    this.edit = true
                }else{
                    Valert({msg: resp.message})
                }
            }).catch(function (error) {
                Valert({msg: error})
            })
        },
        formChange() {
            for (let i = 0; i < this.tableData.length; i++) {
                this.tableData[i].date_departure = this.form.date_departure
                this.tableData[i].date_return = this.form.date_return
                this.tableData[i].std_ord = this.form.std_ord
            }
        },


        // 添加拖拽事件
        addDragEvents() {
            // 获取所有带有类名 'drag-row' 的表格行
            const rows = document.querySelectorAll('.drag-row');

            // 遍历每一行，添加拖拽事件
            rows.forEach((row, index) => {
                row.draggable = true; // 设置行元素为可拖拽
                // 开始拖拽时的事件处理
                row.ondragstart = (event) => this.handleDragStart(event, index);
                // 拖拽经过时的事件处理
                row.ondragover = (event) => this.handleDragOver(event);
                // 拖拽放下时的事件处理
                row.ondrop = (event) => this.handleDrop(event, index);
            });
        },
        // 处理拖拽开始事件
        handleDragStart(event, index) {
            this.draggingIndex = index; // 记录当前拖拽行的索引
            event.dataTransfer.setData('text/plain', index); // 将索引存储到拖拽数据中
            event.dataTransfer.dropEffect = 'move'; // 设置拖拽效果为移动
        },
        // 处理拖拽经过事件
        handleDragOver(event) {
            event.preventDefault(); // 阻止默认事件，允许放置
            event.dataTransfer.dropEffect = 'move'; // 设置拖拽效果为移动
        },
        // 处理拖拽放下事件
        handleDrop(event, targetIndex) {
            const sourceIndex = this.draggingIndex; // 获取开始拖拽时记录的索引

            // 如果源索引和目标索引相同，直接返回
            if (sourceIndex === targetIndex) return;

            // 创建项目列表的副本
            const tableData = [...this.tableData];
            // 删除源位置的项目，并存储被拖拽的项目
            const [movedItem] = tableData.splice(sourceIndex, 1);
            // 在目标位置插入被拖拽的项目
            tableData.splice(targetIndex, 0, movedItem);

            // 更新项目列表数据

            this.staff_save(tableData)
            this.draggingIndex = null; // 重置拖拽索引
        },

        // 保存
        staff_save(data) {
            this.tableLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'staff_save',
                    formDatas: JSON.stringify(data)
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.staff_load()
                    this.staff_datacheck()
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

        staff_edit_save() {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'staff_save',
                    formDatas: JSON.stringify(this.tableData)
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.$message({
                        showClose: true,
                        type: 'success',
                        message: '出差人员列表保存成功！'
                    });
                    this.edit = false
                    this.staff_load()
                    this.staff_datacheck()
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
        staff_datacheck() {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'staff_datacheck'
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

    },
};



const InsDef3001 = {
    template:`
    <div ondragenter="{event.preventDefault();event.dataTransfer.dropEffect = 'move';}">
        <app-area-title>出差人员列表</app-area-title>
        <div class="fr" v-if="!detail">
            <el-button v-show="!edit" type="primary" size="mini" round plain title="编辑" icon="el-icon-edit" @click="edit = true" :disabled="tableData.length === 0">编辑</el-button>
            <el-button v-show="edit" type="primary" size="mini" round plain title="保存" icon="el-icon-check" @click="staff_edit_save()">保存</el-button>
            <el-button type="primary" size="mini" round plain title="添加" icon="el-icon-plus" @click="addStaff()">添加</el-button>
        </div>
        <datacheck-alert :msg="datacheck_msg"></datacheck-alert>
        <el-descriptions class="mb10" label-class-name="my-label" content-class-name="my-content" :column="enable_travel_status ? 4 : 3" border>
            <el-descriptions-item label="行程状态" v-if="enable_travel_status">
                <el-select
                    v-model="travel_status"
                    size="medium"
                    style="width: 100%"
                    :disabled="detail"
                    @change="travelStatusChange">
                    <el-option
                        v-for="item in travel_status_options"
                        :key="item.value"
                        :label="item.label"
                        :value="item.value">
                    </el-option>
                </el-select>
            </el-descriptions-item>
            <el-descriptions-item label="行程起始日">
                <el-date-picker
                    v-show="edit"
                    v-model="form.date_departure"
                    type="date"
                    size="medium"
                    placeholder="选择日期"
                    format="yyyy-MM-dd"
                    value-format="yyyy-MM-dd"
                    :picker-options="datepickerOptions"
                    @change="formChange"
                >
                </el-date-picker>
                <span v-show="!edit">{{ form.date_departure }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="行程结束日">
                <el-date-picker
                    v-show="edit"
                    v-model="form.date_return"
                    type="date"
                    size="medium"
                    placeholder="选择日期"
                    format="yyyy-MM-dd"
                    value-format="yyyy-MM-dd"
                    :picker-options="datepickerOptions"
                    @change="formChange"
                >
                </el-date-picker>
                <span v-show="!edit">{{ form.date_return }}</span>
            </el-descriptions-item>
            <el-descriptions-item label="目的地城市">
                <el-cascader
                    v-show="edit"
                    v-model="form.std_ord"
                    :options="cityOptions"
                    :props="{ emitPath: false }"
                    @change="formChange"
                    placeholder="请选择城市"
                    size="medium"
                    clearable
                    filterable>
                </el-cascader>
                <span v-show="!edit">{{ (cityOptions.find(item => item.children?.some(c => c.value === form.std_ord))?.label||'') + ' ' + (cityOptions.find(item => item.children?.some(c => c.value === form.std_ord))?.children.find(c => c.value === form.std_ord)?.label||'') }}</span>
            </el-descriptions-item>
        </el-descriptions>
        <el-table
                v-loading="tableLoading"
                :data="tableData"
                class="common"
                stripe border
                style="width: 100%"
                row-class-name="drag-row"
        >
            <el-table-column label="排序" width="60" align="center" :show-overflow-tooltip="true" :resizable="false" v-if="!detail">
                <template slot-scope="scope">
                    <i class="icon iconfont icon-dragsort drag-icon"></i>
                </template>
            </el-table-column>
            <el-table-column type="index" align="center" width="60" label="序号" :resizable="false"></el-table-column>
            <el-table-column label="出差人员" align="left" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    {{ scope.row.traveller_uid }}-{{ scope.row.traveller_name }}
                </template>
            </el-table-column>
            <el-table-column prop="request_appid" label="审批单号" align="center" :show-overflow-tooltip="true" :resizable="false"></el-table-column>
            <el-table-column prop="traveller_type" label="职级/类别" align="center" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    <span>{{ scope.row.traveller_type }}</span>
                </template>
            </el-table-column>
            <el-table-column prop="traveller_title" label="职称" align="center" :show-overflow-tooltip="true" :resizable="false">
                <template slot-scope="scope">
                    <el-select v-if="edit && scope.row.traveller_type === '外单位人员'" v-model="scope.row.traveller_title" placeholder="请选择" size="small">
                        <el-option
                            v-for="item in title_options"
                            :key="item.value"
                            :label="item.label"
                            :value="item.value">
                        </el-option>
                    </el-select>
                    <span v-else>{{ scope.row.traveller_title }}</span>
                </template>
            </el-table-column>
            <el-table-column
                v-if="!detail"
                label="操作"
                :resizable="false"
                width="80"
                align="center"
                fixed="right">
                <template slot-scope="scope">
						<el-button size="mini" class="setting_btn btn_noboder" title="删除" @click="deleteStaff(scope.row)">
							<i class="i_del_light"></i>
						</el-button>
                </template>
            </el-table-column>
        </el-table>
        <!--添加-->
        <expense-apply-travel-staff ref="staffDialog" @add-staff="travelAddStaff"></expense-apply-travel-staff>
        <el-divider v-if="divider"></el-divider>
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
        data_check: {
            type: Boolean,
            default: true
        },
        // 是否启用车程状态（正常出行/未出行）切换，false 时整块隐藏并恢复 3 列布局
        enable_travel_status: {
            type: Boolean,
            default: true
        },
        divider: {
            type: Boolean,
            default: true
        },
    },
    components: {
        'app-area-title': AppAreaTitle,
        'expense-apply-travel-staff': ExpenseApplyTravelStaffNew,
        'datacheck-alert': DatacheckAlert,
    },
    data() {
        return {
            edit: false,
            tableData: [],
            tableLoading: false,
            form: {
                date_departure: '',
                date_return: '',
                std_ord: '',
            },
            travel_status: '1',
            travel_status_options: [{
                value: '1',
                label: '正常出行'
            }, {
                value: '0',
                label: '未出行'
            }],
            cityOptions: [],
            type_options: [{
                value: '校领导',
                label: '校领导'
            }, {
                value: '一般在职人员',
                label: '一般在职人员'
            }, {
                value: '学生',
                label: '学生'
            }, {
                value: '退休人员',
                label: '退休人员'
            }, {
                value: '外单位人员',
                label: '外单位人员'
            }],
            title_options: [{
                value: '二级教授及以上',
                label: '二级教授及以上'
            }, {
                value: '三、四级教授',
                label: '三、四级教授'
            }, {
                value: '其他',
                label: '其他'
            }],
            saveStaffData: [],
            draggingIndex: null,// 当前正在拖拽的行索引

            datepickerOptions: {
                // disabledDate(time) {
                //     return time.getTime() < Date.now()
                // },
                shortcuts: [
                    {
                        text: '半年后',
                        onClick(picker) {
                            const date = new Date()
                            date.setTime(date.getTime() + 3600 * 1000 * 24 * 365 / 2)
                            picker.$emit('pick', date)
                        }
                    },
                    {
                        text: '一年后',
                        onClick(picker) {
                            const date = new Date()
                            date.setTime(date.getTime() + 3600 * 1000 * 24 * 365)
                            picker.$emit('pick', date)
                        }
                    },
                    {
                        text: '两年后',
                        onClick(picker) {
                            const date = new Date()
                            date.setTime(date.getTime() + 3600 * 1000 * 24 * 365 * 2)
                            picker.$emit('pick', date)
                        }
                    }
                ]
            },
        };
    },
    created() {
        if (this.detail) {
            this.query_load_TravelV2Staff()
            this.city_filter()
        } else {
            this.staff_load()
            this.city_filter()
        }
    },
    methods: {
        // 加载组件信息函数名固定为load
        load() {
            console.log('load');
            this.city_filter()
            this.staff_load()
        },
        // 保存组件信息函数名固定为save(如果有)
        save() {
            console.log('save');
            this.staff_edit_save()
        },
        // 告诉父组件需要刷新，写法固定
        callParentFunc() {
            this.$emit("re-load", "");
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
            axios({
                method: 'post', url: '/ExpenseApplyUTravel',
                data: {
                    ajax: true, act: 'tra_init',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.cityOptions = this.transformToCascaderOptions(res.objectMap.provMap)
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

        staff_load(callback) {
            this.tableLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'staff_load',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.tableData = res.objectMap.teamdtls
                    if (res.objectMap.teamdtls.length > 0) {
                        this.form.date_departure = res.objectMap.teamdtls[0].date_departure
                        this.form.date_return = res.objectMap.teamdtls[0].date_return
                        this.form.std_ord = res.objectMap.teamdtls[0].std_ord
                        this.travel_status = res.objectMap.teamdtls[0].request_appid === '未出行' ? '0' : '1'
                    } else {
                        this.form.date_departure = ''
                        this.form.date_return = ''
                        this.form.std_ord = ''
                        this.travel_status = '1'
                    }
                    for (let i = 0; i < this.tableData.length; i++) {
                        if (this.tableData[i].date_departure === '')
                            this.tableData[i].date_departure = this.form.date_departure
                        if (this.tableData[i].date_return === '')
                            this.tableData[i].date_return = this.form.date_return
                        if (this.tableData[i].std_ord === '')
                            this.tableData[i].std_ord = this.form.std_ord
                    }
                    this.tableLoading = false
                    this.$nextTick(() => {
                        this.addDragEvents()
                    });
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
        query_load_TravelV2Staff(){
            this.tableLoading = true
            axios({
                method: "post", url: "/ExpenseApplyUQuery",
                data: {
                    ajax: true, act: "query_load_TravelV2Staff", applyId: this.apply_id,
                },
            }).then(response => {
                let res = response.data;
                if(res.success){
                    this.tableData = res.objectMap.teamdtls
                    if (res.objectMap.teamdtls.length > 0) {
                        this.form.date_departure = res.objectMap.teamdtls[0].date_departure
                        this.form.date_return = res.objectMap.teamdtls[0].date_return
                        this.form.std_ord = res.objectMap.teamdtls[0].std_ord
                        this.travel_status = res.objectMap.teamdtls[0].request_appid === '未出行' ? '0' : '1'
                    } else {
                        this.travel_status = '1'
                    }
                    this.tableLoading = false
                }else{
                    Valert({msg:res.message});
                }
            }).catch(error=> {
                Valert({msg:error});
            })
        },
        deleteStaff(row) {
            this.$confirm(`确定要删除 <b>${row.traveller_uid} - ${row.traveller_name}</b> 这条记录吗？`, '提示', {
                confirmButtonText: '确定',
                cancelButtonText: '取消',
                type: 'warning',
                dangerouslyUseHTMLString: true
            }).then(() => {
                axios({
                    method: 'post', url: '/ExpenseApplyUTravelV2',
                    data: {
                        ajax: true, act: 'staff_del',
                        apply_id: row.apply_id,
                        ord: row.ord,
                    },
                }).then(response => {
                    let res = response.data;
                    if (res.success) {
                        this.staff_load()
                        this.callParentFunc()
                        this.$message({
                            showClose: true,
                            type: 'success',
                            message: '删除成功！'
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
            }).catch(() => {});
        },
        addStaff(){
            this.$refs.staffDialog.isShowWindow = true
        },
        travelAddStaff(data){
            console.log(data)
            this.saveStaffData = []
            let len = this.tableData.length
            for (let i = 0; i < data.length; i++) {
                let user = data[i]
                let staff = {}
                staff.dtl = []
                this.curOrd += 100
                staff.name = user.name
                staff.ord = this.curOrd
                staff.uni_no = user.uni_no
                if(staff.uni_no === undefined){
                    staff.uni_no = '*' + staff.ord
                }
                staff.ditto_flag = (len + i) > 0 ? 'T'  :'F'
                this.saveStaffData.push(staff)
            }
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'staff_add', isEdit: false, formDatas: JSON.stringify(this.saveStaffData)
                },
            }).then(response => {
                let resp = response.data
                if(resp.success){
                    //重新加载差旅信息
                    this.staff_load()
                    this.saveStaffData = []
                    this.edit = true
                }else{
                    Valert({msg: resp.message})
                }
            }).catch(function (error) {
                Valert({msg: error})
            })
        },
        formChange() {
            for (let i = 0; i < this.tableData.length; i++) {
                this.tableData[i].date_departure = this.form.date_departure
                this.tableData[i].date_return = this.form.date_return
                this.tableData[i].std_ord = this.form.std_ord
            }
        },


        // 添加拖拽事件
        addDragEvents() {
            // 获取所有带有类名 'drag-row' 的表格行
            const rows = document.querySelectorAll('.drag-row');

            // 遍历每一行，添加拖拽事件
            rows.forEach((row, index) => {
                row.draggable = true; // 设置行元素为可拖拽
                // 开始拖拽时的事件处理
                row.ondragstart = (event) => this.handleDragStart(event, index);
                // 拖拽经过时的事件处理
                row.ondragover = (event) => this.handleDragOver(event);
                // 拖拽放下时的事件处理
                row.ondrop = (event) => this.handleDrop(event, index);
            });
        },
        // 处理拖拽开始事件
        handleDragStart(event, index) {
            this.draggingIndex = index; // 记录当前拖拽行的索引
            event.dataTransfer.setData('text/plain', index); // 将索引存储到拖拽数据中
            event.dataTransfer.dropEffect = 'move'; // 设置拖拽效果为移动
        },
        // 处理拖拽经过事件
        handleDragOver(event) {
            event.preventDefault(); // 阻止默认事件，允许放置
            event.dataTransfer.dropEffect = 'move'; // 设置拖拽效果为移动
        },
        // 处理拖拽放下事件
        handleDrop(event, targetIndex) {
            const sourceIndex = this.draggingIndex; // 获取开始拖拽时记录的索引

            // 如果源索引和目标索引相同，直接返回
            if (sourceIndex === targetIndex) return;

            // 创建项目列表的副本
            const tableData = [...this.tableData];
            // 删除源位置的项目，并存储被拖拽的项目
            const [movedItem] = tableData.splice(sourceIndex, 1);
            // 在目标位置插入被拖拽的项目
            tableData.splice(targetIndex, 0, movedItem);

            // 更新项目列表数据

            this.staff_save(tableData)
            this.draggingIndex = null; // 重置拖拽索引
        },

        // 保存
        staff_save(data) {
            this.tableLoading = true
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'staff_save',
                    formDatas: JSON.stringify(data)
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.staff_load()
                    this.staff_datacheck()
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

        staff_edit_save() {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'staff_save',
                    formDatas: JSON.stringify(this.tableData)
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.$message({
                        showClose: true,
                        type: 'success',
                        message: '出差人员列表保存成功！'
                    });
                    this.edit = false
                    this.staff_load()
                    this.staff_datacheck()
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
        // 行程状态切换：正常出行=1，未出行=0
        travelStatusChange(status) {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'staff_travel_status',
                    status: status,
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    //先刷新人员数据回填，再通知框架刷新其他组件
                    this.staff_load(() => {
                        this.callParentFunc()
                    })
                } else {
                    // 设置失败时回退下拉框显示为切换前的值
                    this.travel_status = status === '1' ? '0' : '1'
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(error => {
                this.travel_status = status === '1' ? '0' : '1'
                Valert({msg: error});
            });
        },

        staff_datacheck() {
            if (this.data_check) {
                axios({
                    method: 'post', url: '/ExpenseApplyUTravelV2',
                    data: {
                        ajax: true, act: 'staff_datacheck'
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
            } else {
                this.callParentFunc()
            }
        },

    },
};