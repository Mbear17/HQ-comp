const InsDef3002 = {
    template: /* html */ 
    `
    <div>
        <app-area-title>城市间交通</app-area-title>
        <div class="fr">
            <!-- 原“添加其他行程”按钮隐藏，弹窗和后端逻辑保留 -->
            <el-button v-if="false" type="primary" size="mini" round plain icon="el-icon-plus" @click="addTravffic()">添加其他行程</el-button>
            <template v-if="!detail">
            <el-button
                v-show="!edit"
                type="primary"
                size="mini"
                round
                plain
                title="编辑"
                icon="el-icon-edit"
                @click="showEdit">
                编辑
            </el-button>

            <el-button
                v-show="edit"
                type="primary"
                size="mini"
                round
                plain
                title="保存"
                icon="el-icon-check"
                @click="saveAllRows">
                保存
            </el-button>

            <el-button
                type="primary"
                size="mini"
                round
                plain
                title="添加"
                icon="el-icon-plus"
                @click="addInlineRow">
                添加
            </el-button>
            </template>
            
        </div>
        <datacheck-alert :msg="datacheck_msg" v-if="!detail">
            <div v-if="showOverFlag === 'T'" style="margin-top: 8px;">
                <el-checkbox v-model="overFlag" true-label="T" false-label="F" @change="overFlag_change()">我确认相关差旅标准</el-checkbox>
            </div>
        </datacheck-alert>

        <el-table
            :key="tableKey"
            v-loading="loading"
            :data="tableData"
            class="common table ins-def-3002-table"
            border stripe
            :span-method="objectSpanMethod"
            :show-summary="true"
            :summary-method="tableData.length && getSummaries"
            summary-text="合计">
            <el-table-column prop="traveller_uid" label="出差人员" width="227" align="left">
                <template slot-scope="scope">
                    <el-select
                        v-show="edit"
                        v-model="scope.row.traveller_uid"
                        size="small"
                        filterable
                        style="width:100%"
                        @change="handleInlinePersonChange(scope.row)">
                        <el-option
                            v-for="item in teams"
                            :key="item.traveller_uid"
                            :label="item.traveller_uid + '-' + item.traveller_name"
                            :value="item.traveller_uid">
                        </el-option>
                    </el-select>

                    <span v-show="!edit">
                        {{ (scope.row.traveller_uid || '') + (scope.row.traveller_name ? ('-' + scope.row.traveller_name) : '') }}
                    </span>
                </template>                        
            </el-table-column>

            <el-table-column prop="traveller_std" label="差标等级" width="115" align="center">
                <template slot-scope="scope">
                    <el-select
                        v-show="edit"
                        v-model="scope.row.traveller_std"
                        size="small"
                        style="width:100%"
                        disabled
                        >
                        <el-option
                        v-for="opt in stdlevels"
                        :key="opt.level_no"
                        :label="opt.level_name"
                        :value="opt.level_no"/>
                        </el-option>
                    </el-select>

                    <span v-show="!edit">{{scope.row.traveller_std_CN || getStdLevelName(scope.row.traveller_std) || scope.row.traveller_std || ''}}</span>
                </template>
            </el-table-column>

            <el-table-column prop="riding_date" label="行程日期" width="170" align="center">
                <template slot-scope="scope">
                    <el-date-picker
                        v-show="edit"
                        v-model="scope.row.riding_date"
                        type="date"
                        size="small"
                        value-format="yyyy-MM-dd"
                        format="yyyy-MM-dd"
                        style="width:100%">
                    </el-date-picker>

                    <span v-show="!edit">{{scope.row.riding_date}}</span>
                </template>
            </el-table-column>

            <el-table-column prop="station_from" label="出发站" min-width="120" align="center">
                <template slot-scope="scope">
                    <el-input
                        v-show="edit"
                        v-model="scope.row.station_from"
                        size="small"
                        style="width:100%">
                    </el-input>

                    <span v-show="!edit">{{scope.row.station_from}}</span>
                </template>
            </el-table-column>

            <el-table-column prop="station_to" label="到达站" min-width="120" align="center">
                <template slot-scope="scope">
                    <el-input
                        v-show="edit"
                        v-model="scope.row.station_to"
                        size="small"
                        style="width:100%">
                    </el-input>

                    <span v-show="!edit">{{scope.row.station_to}}</span>
                </template>
            </el-table-column>

            <el-table-column prop="traffic_type" label="交通工具" width="120" align="center">
                <template slot-scope="scope">
                    <el-select
                        v-show="edit"
                        v-model="scope.row.traffic_type"
                        size="small"
                        style="width:100%" 
                        @change="handleTrafficTypeChange(scope.row)">
                        <el-option
                            v-for="item in getTrafficTypes()"
                            :key="item"
                            :label="item"
                            :value="item">
                        </el-option>
                    </el-select>

                    <span v-show="!edit">{{scope.row.traffic_type}}</span>
                </template>
            </el-table-column>

            <el-table-column prop="seat_grade" label="舱位/等级" min-width="90" align="center">
                <template slot-scope="scope">
                    <el-select
                        v-show="edit"
                        v-model="scope.row.seat_grade"
                        size="small"
                        filterable
                        allow-create
                        clearable
                        style="width:100%">
                        <el-option
                            v-for="item in getSeatOptions(scope.row.traffic_type)"
                            :key="item.traffic_type + item.seat_level"
                            :label="item.seat_level"
                            :value="item.seat_level">
                        </el-option>
                    </el-select>

                    <span v-show="!edit">{{scope.row.seat_grade}}</span>
                </template>
            </el-table-column>

            <el-table-column prop="transport_ticket" label="票面金额（元）" min-width="90" align="right">
                <template slot-scope="scope">
                    <el-input-number
                        v-show="edit"
                        v-model="scope.row.transport_ticket"
                        :precision="2"
                        :controls="false"
                        size="small"
                        style="width:100%">
                    </el-input-number>

                    <span v-show="!edit">{{formatCurrency(scope.row.transport_ticket)}}</span>
                </template>
            </el-table-column>

            <el-table-column prop="transport_amt" label="实报金额（元）" min-width="90" align="right">
                <template slot-scope="scope">
                    <el-input-number
                        v-show="edit"
                        v-model="scope.row.transport_amt"
                        :precision="2"
                        :controls="false"
                        size="small"
                        style="width:100%">
                    </el-input-number>

                    <span v-show="!edit">{{formatCurrency(scope.row.transport_amt)}}</span>                
                </template>
            </el-table-column>

            <el-table-column label="操作" width="70" align="center" v-if="!detail">
                <template slot-scope="scope">
                    <el-button size="mini" class="setting_btn btn_noboder" @click="deleteWindow(scope.row)">
                        <i class="i_del_light"></i>
                    </el-button>
                </template>
            </el-table-column>
        </el-table>

        <el-divider v-if="divider"></el-divider>

        <el-dialog 
            title="添加其他行程"
            :visible.sync="addTravfficDialog"
            width="900px"
            class="w_center travel-dialog"
            :show-close="false"
            @close="closeDialog">

            <div class="dialog-tip">
                <i class="el-icon-info"></i> 您可以在此添加出差人员的其他相关行程
            </div>

            <div class="tc addForm">
                <el-form class="mt20" label-width="90px" :model="addForm" size="small">

                    <el-row :gutter="20">
                        <el-col :span="8">
                            <el-form-item label="出差人员：">
                                <el-select v-model="addForm.traveller_uid" style="width:100%" filterable @change="handlePersonChange">
                                    <el-option v-for="item in teams"
                                        :key="item.traveller_uid"
                                        :label="item.traveller_uid + '-' + item.traveller_name"
                                        :value="item.traveller_uid"/>
                                </el-select>
                            </el-form-item>
                        </el-col>

                        <el-col :span="8">
                            <el-form-item label="人员级别：">
                                <el-select
                                    v-model="addForm.traveller_std"
                                    :key="stdSelectKey"
                                    size="small"
                                    style="width:100%"
                                    disabled>                                
                                    <el-option
                                    v-for="opt in stdlevels"
                                    :key="opt.level_no"
                                    :label="opt.level_name"
                                    :value="opt.level_no"/>
                                </el-select>
                            </el-form-item>
                        </el-col>

                        <el-col :span="8">
                            <el-form-item label="行程日期：">
                                <el-date-picker v-model="addForm.riding_date" type="date" style="width:100%" value-format="yyyy-MM-dd"/>
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="20">
                        <el-col :span="8">
                            <el-form-item label="出发站点：">
                                <el-input v-model="addForm.station_from"/>
                            </el-form-item>
                        </el-col>
                        <el-col :span="8">
                            <el-form-item label="到达站点：">
                                <el-input v-model="addForm.station_to"/>
                            </el-form-item>
                        </el-col>
                        <el-col :span="8">
                            <el-form-item label="交通工具：">
                                <el-select v-model="addForm.traffic_type" style="width:100%">
                                    <el-option label="飞机" value="飞机"/>
                                    <el-option label="火车" value="火车"/>
                                </el-select>
                            </el-form-item>
                        </el-col>
                    </el-row>

                    <el-row :gutter="20">
                        <el-col :span="8">
                            <el-form-item label="舱位/等级：">
                                <el-input v-model="addForm.seat_grade"/>
                            </el-form-item>
                        </el-col>
                        <el-col :span="8">
                            <el-form-item label="票面金额：">
                                <el-input-number v-model="addForm.transport_ticket" :precision="2" :controls="false" style="width:100%"/>
                            </el-form-item>
                        </el-col>
                        <el-col :span="8">
                            <el-form-item label="实报金额：">
                                <el-input-number v-model="addForm.transport_amt" :precision="2" :controls="false" style="width:100%"/>
                            </el-form-item>
                        </el-col>
                    </el-row>

                </el-form>
            </div>

            <span slot="footer">
                <el-button @click="addTravfficDialog=false" round>取消</el-button>
                <el-button type="primary" @click="confirmAdd" plain round>确认保存</el-button>
            </span>
        </el-dialog>
    </div>
    `,
    components: {
        'app-area-title': AppAreaTitle,
        'datacheck-alert': DatacheckAlert,
    },
    props: {
        datacheck_msg: {
            type: String,
            default: ''
        },
        detail: {
            type: Boolean,
            default: false
        },
        divider: {
            type: Boolean,
            default: true
        },
    },
    data() {
        return {
            loading: false,
            edit: false,
            tableKey: 0,
            tableData: [],
            dataText: "暂无数据",
            table_empty_img: "el-icon-document-delete",
            addTravfficDialog: false,
            addForm: {
                ord: '', 
                traveller_uid: '',
                traveller_name: '',
                traveller_std: '',
                riding_date: '',
                station_from: '',
                station_to: '',
                traffic_type: '',
                seat_grade: '',
                transport_ticket: 0,
                transport_amt: 0,
                data_src: '2'
            },
            teams: [],
            seats:[], // 座位等级
            stdlevels:[], // 差标等级备选
            stdSelectKey: 0,
            rankOptions: [],
            spanArr: [],
            expendDefs: [],
            showOverFlag: 'F',
            overFlag: 'F',
            totalTravel: ''
        };
    },
    created() {
        this.load('F');
        this.traffic_editinit()
    },
    methods: {
        load(flag, callback) {
            this.loading = true;
            // this.expend_load();

            const runLoad = (callback) => {
                axios.post('/ExpenseApplyUTravelV2', { ajax: true, act: 'traffic_load' })
                    .then(res => {
                        if (res.data.success) {
                            let travels = res.data.objectMap.travels || [];
                            this.tableData = travels.map((travel) => {
                                return {...travel, ...travel._prop}
                            })
                            this.calculateSpan();
                            this.tableKey++;
                            callback && callback();
                        }else {
                            Valert({
                                showClose: true,
                                type: 'error',
                                msg: res.data.message
                            });
                        }
                        this.loading = false;
                    }).catch(() => {
                        this.loading = false;
                    });

                axios.post('/ExpenseSolution', { ajax: true, act: 'TravelRank' })
                    .then(res => {
                        if (res.data.success) {
                            this.rankOptions = res.data.objectMap.rank || [];
                        }else {
                            Valert({
                                showClose: true,
                                type: 'error',
                                msg: res.data.message
                            });
                        }
                    });
            };

            if (flag === 'T') {
                this.traffic_editinit(() => {
                    runLoad(() => {
                        // this.busi_save(() => {
                            this.callParentFunc();
                            callback && callback();
                        // });
                    });
                });
            } else if (flag === 'F') {
                runLoad(callback);
            }
        },

        // 告诉父组件需要刷新，写法固定
        callParentFunc() {
            this.$emit("re-load", "");
        },


        expend_load() {
            axios({
                method: "post",
                url: "/ExpenseApplyUTravelV2",
                data: {
                    ajax: true,
                    act: "expend_load",
                    amt_dealtypes: '2011',
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.expendDefs = res.objectMap.expendDefs;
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

        traffic_editinit(callback) {
            axios.post('/ExpenseApplyUTravelV2', { ajax: true, act: 'traffic_editinit' })
                .then(res => {
                    if (res.data.success) {
                        this.teams = res.data.objectMap.teams || [];
                        this.seats = res.data.objectMap.seats || [];                        callback && callback();
                        this.stdlevels = res.data.objectMap.stdlevels || [];
                        this.showOverFlag = res.data.objectMap.showOverFlag || 'F'
                        this.overFlag = res.data.objectMap.overFlag || 'F'
                        this.$nextTick(() => {
                            this.stdSelectKey++;
                        });
                    }else {
                        Valert({
                            showClose: true,
                            type: 'error',
                            msg: res.data.message
                        });
                    }
                })
        },
        traffic_datacheck() {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'traffic_datacheck'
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
        overFlag_change() {
            axios({
                method: 'post', url: '/ExpenseApplyUTravelV2',
                data: {
                    ajax: true, act: 'travel_overstd',
                    overFlag: this.overFlag
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.traffic_editinit()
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

        showEdit() {
            this.traffic_editinit(() => {
                this.edit = true;
            });
        },
getStdLevelName(levelNo) {
        if (!Array.isArray(this.stdlevels) || this.stdlevels.length === 0) {
            return levelNo || '';
        }

        const item = this.stdlevels.find(opt =>
            String(opt.level_no) === String(levelNo)
        );

        return item ? item.level_name : (levelNo || '');
    },
        addInlineRow() {
            this.traffic_editinit(() => {
                this.edit = true;
                this.tableData.push({
                    ord: '',
                    traveller_uid: '',
                    traveller_name: '',
                    traveller_std: '',
                    riding_date: '',
                    station_from: '',
                    station_to: '',
                    traffic_type: '',
                    seat_grade: '',
                    transport_ticket: 0,
                    transport_amt: 0,
                    data_src: '2'
                });
                this.tableKey++;
            });
        },

        handleInlinePersonChange(row) {
        const person = this.teams.find(p => p.traveller_uid === row.traveller_uid);
        if (person) {
            row.traveller_name = person.traveller_name;

            // ⭐ 防御：stdlevels没加载时直接跳过
            if (!this.stdlevels || !this.stdlevels.length) return;

            const std = this.stdlevels.find(
                s => s.level_no === person.seat_stdlevel
            );

            if (std) {
                row.traveller_std = std.level_no;
            }
        }
        },

        saveAllRows() {
            if (!this.tableData.length) {
                this.edit = false;
                return;
            }

            for (let i = 0; i < this.tableData.length; i++) {
                const row = this.tableData[i];

                const requiredFields = [
                    { key: 'traveller_uid', label: '出差人员' },
                    // { key: 'traveller_std', label: '差标等级' },
                    { key: 'riding_date', label: '行程日期' },
                    { key: 'station_from', label: '出发站' },
                    { key: 'station_to', label: '到达站' },
                    { key: 'traffic_type', label: '交通工具' },
                    { key: 'seat_grade', label: '舱位/等级' },
                    { key: 'transport_ticket', label: '票面金额' },
                    { key: 'transport_amt', label: '实报金额' }
                ];

                const emptyField = requiredFields.find(field => {
                    const value = row[field.key];

                    // 金额为 0 时不算空
                    return value === null ||
                        value === undefined ||
                        (typeof value === 'string' && value.trim() === '');
                });

                if (emptyField) {
                    this.$message.warning(
                        `第 ${i + 1} 行的“${emptyField.label}”不能为空`
                    );
                    return;
                }
            }

            this.loading = true;

            // 改为串行：逐条顺序保存
            const saveSequential = async () => {
                    const res = await axios.post('/ExpenseApplyUTravelV2', {
                        ajax: true,
                        act: 'traffic_editsave',
                        formDatas: JSON.stringify(this.tableData)
                    });
                    if (!res.data.success) {
                        this.loading = false;
                        Valert({ showClose: true, type: 'error', msg: res.data.message });
                        return;
                    }
                this.load('F', () => {
                    // this.busi_save(() => {
                        this.edit = false;
                        this.$message.success('保存成功');
                    // });
                });
                this.traffic_datacheck()
            };

            saveSequential().catch(error => {
                this.loading = false;
                Valert({ msg: error });
            });
        },

        getTotalCostTraffic() {
            const values = this.tableData.map(item => Number(item.transport_amt));
            const total = values.reduce((prev, curr) => !isNaN(curr) ? prev + curr : prev, 0);
            return total.toFixed(2);
        },

        busi_save(callback) {
            const result = {};
            const codes = [];

            this.expendDefs.forEach(item => {
                const code = item.expend_code;
                let amt = '0';

                if (code === '21-2005') amt = this.getTotalCostTraffic();

                result[`amt${code}`] = amt;
                result[`open${code}`] = 'T';
                codes.push(code);
            });

            result.busiCodes = codes.join(',');

            axios({
                method: "post",
                url: "/ExpenseApplyUInsV2",
                data: {
                    ajax: true,
                    act: "busi_save",
                    formDatas: JSON.stringify(result)
                },
            }).then(response => {
                let res = response.data;
                if (res.success) {
                    this.car_save(result, callback);
                } else {
                    this.loading = false;
                    Valert({
                        showClose: true,
                        type: 'error',
                        msg: res.message
                    });
                }
            }).catch(error => {
                this.loading = false;
                Valert({msg: error});
            });
        },

        car_save(result, callback) {
            axios({
                method: 'post',
                url: '/ExpenseApply',
                data: {
                    ajax: true,
                    act: 'car_save',
                    formDatas: JSON.stringify(result),
                },
                loading: { target: ".form_car" }
            }).then(response => {
                let resp = response.data;
                if (resp.success) {
                    callback && callback();
                } else {
                    this.loading = false;
                    Valert({msg: resp.message});
                }
            }).catch(error => {
                this.loading = false;
                Valert({msg: error});
            });
        },

        saveRow(row) {
            const postData = {
                ajax: true,
                act: 'traffic_editsave',
                ord: row.ord,
                formDatas: JSON.stringify(row)
            };

            axios.post('/ExpenseApplyUTravelV2', postData).then(res => {
                if (res.data.success) {
                    this.load('F', () => {
                        // this.busi_save(() => {
                            this.$message.success('保存成功');
                        // });
                    });
                }else {
                        Valert({
                            showClose: true,
                            type: 'error',
                            msg: res.data.message
                        });
                    }
            });
        },

        confirmAdd() {
            if (!this.addForm.traveller_uid || !this.addForm.riding_date) {
                this.$message.warning('请选择人员和日期');
                return;
            }

            const postData = {
                ajax: true,
                act: 'traffic_editsave',
                ord: this.addForm.ord || '',
                formDatas: JSON.stringify(this.addForm)
            };

            this.loading = true;

            axios.post('/ExpenseApplyUTravelV2', postData).then(res => {
                if (res.data.success) {
                    this.addTravfficDialog = false;
                    this.load('F', () => {
                        // this.busi_save(() => {
                            this.$message.success('保存成功');
                        // });
                    });
                } else {
                    this.loading = false;
                        Valert({
                            showClose: true,
                            type: 'error',
                            msg: res.data.message
                        });
                }
            }).catch(() => {
                this.loading = false;
            });
        },

        handlePersonChange(uid) {
            const person = this.teams.find(p => p.traveller_uid === uid);

            if (person) {
                this.addForm.traveller_name = person.traveller_name;

                const std = this.stdlevels.find(
                    s => s.level_no === person.seat_stdlevel
                );

                if (std) {
                    this.addForm.traveller_std = std.level_no;
                }
            }
        },

        addTravffic() {
            this.traffic_editinit(() => {
                this.closeDialog();
                this.addTravfficDialog = true;
            });
        },

        calculateSpan() {
            this.spanArr = [];
            let pos = 0;

            for (let i = 0; i < this.tableData.length; i++) {
                if (i === 0) {
                    this.spanArr.push(1);
                    pos = 0;
                } else {
                    if (this.tableData[i].traveller_uid === this.tableData[i - 1].traveller_uid) {
                        this.spanArr.push(0);
                        this.spanArr[pos] += 1;
                    } else {
                        this.spanArr.push(1);
                        pos = i;
                    }
                }
            }
        },

        objectSpanMethod({ rowIndex, columnIndex }) {
            // 编辑态不合并，避免同一个人的多条记录编辑控件被 rowspan 隐藏
            if (this.edit) {
                return [1, 1];
            }

            // 非编辑态保持原来一致：出差人员、级别两列合并
            if (columnIndex === 0 || columnIndex === 1) {
                const _row = this.spanArr[rowIndex];
                return [_row, _row > 0 ? 1 : 0];
            }
        },

        getSummaries(param) {
            const { columns, data } = param;
            const sums = [];

            const values = data.map(item => Number(item.transport_amt));
            const total = values.reduce((prev, curr) => !isNaN(curr) ? prev + curr : prev, 0);
            const totalTravel_local = formatCurrency(total.toFixed(2));

            columns.forEach((column, index) => {
                if (index === 0) { 
                    sums[index] = '合计：' + totalTravel_local + '元';
                    return; 
                }

                if (column.property === 'transport_amt') {
                    sums[index] = totalTravel_local + '元';
                } else {
                    sums[index] = '';
                }
            });

            return sums;
        },        

        closeDialog() {
            this.addForm = {
                ord: '',
                traveller_uid: '',
                traveller_name: '',
                traveller_std: '',
                riding_date: '',
                station_from: '',
                station_to: '',
                traffic_type: '',
                seat_grade: '',
                transport_ticket: 0,
                transport_amt: 0,
                data_src: '2'
            };
        },

        deleteWindow(row) {
            this.$confirm('确定要删除吗？', '提示', { type: 'warning' }).then(() => {
                const index = this.tableData.indexOf(row);
                // 前端新增未保存数据
                if (!row.ord) {
                    if (index > -1) {
                        this.tableData.splice(index, 1);
                        this.calculateSpan();
                        this.tableKey++;
                    }
                    this.$message.success('删除成功');
                    return;
                }                
                axios({
                    method: "post",
                    url: "/ExpenseApplyUTravelV2",
                    data: {
                        ajax: true,
                        act: "traffic_delete",
                        ord: row.ord
                    },
                }).then(response => {
                    let res = response.data;
                    if (res.success) {
                        const index = this.tableData.indexOf(row);
                        if (index > -1) {
                            this.tableData.splice(index, 1);
                            this.calculateSpan();
                        }

                        this.load('F', () => {
                            // this.busi_save(() => {
                                this.$message.success('保存成功');
                            // });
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

        getTrafficTypes() {
            const types = [...new Set(
                (this.seats || []).map(item => item.traffic_type)
            )];
            return types;
        },
        getSeatOptions(trafficType) {
            return (this.seats || []).filter(
                item => item.traffic_type === trafficType
            );
        },
        handleTrafficTypeChange(row) {
            row.seat_grade = '';
        }, 
    }
};